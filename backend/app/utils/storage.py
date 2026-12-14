import io
import logging
import os
from abc import ABC, abstractmethod

import cloudinary.uploader
import cloudinary.utils
from cloudinary.exceptions import Error as CloudinaryError

from app.utils.errors import AppError

logger = logging.getLogger(__name__)


class StorageBackend(ABC):
    @abstractmethod
    def save(self, rel_path: str, data: bytes) -> str:
        """Save bytes at relative path and return relative path."""

    @abstractmethod
    def delete(self, rel_path: str) -> None:
        """Delete file at relative path if it exists."""

    @abstractmethod
    def url(self, rel_path: str | None) -> str | None:
        """Return public URL for relative path."""


class LocalStorage(StorageBackend):
    def __init__(self, upload_dir: str, url_prefix: str = "/uploads"):
        self.upload_dir = os.path.abspath(upload_dir)
        self.url_prefix = url_prefix.rstrip("/")

    def _full_path(self, rel_path: str) -> str:
        clean = rel_path.lstrip("/\\")
        full = os.path.abspath(os.path.join(self.upload_dir, clean))
        if not full.startswith(self.upload_dir):
            raise ValueError("Invalid storage path")
        return full

    def save(self, rel_path: str, data: bytes) -> str:
        full = self._full_path(rel_path)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "wb") as f:
            f.write(data)
        return rel_path.replace("\\", "/").lstrip("/")

    def delete(self, rel_path: str) -> None:
        if not rel_path:
            return
        full = self._full_path(rel_path)
        if os.path.isfile(full):
            os.remove(full)

    def url(self, rel_path: str | None) -> str | None:
        if not rel_path:
            return None
        clean = rel_path.replace("\\", "/").lstrip("/")
        return f"{self.url_prefix}/{clean}"


class CloudinaryStorage(StorageBackend):
    """Cloudinary persistent cloud image storage backend."""

    def __init__(
        self,
        cloud_name: str,
        api_key: str,
        api_secret: str,
    ):
        missing = [
            name
            for name, val in [
                ("CLOUDINARY_CLOUD_NAME", cloud_name),
                ("CLOUDINARY_API_KEY", api_key),
                ("CLOUDINARY_API_SECRET", api_secret),
            ]
            if not val
        ]
        if missing:
            raise RuntimeError(f"Missing required Cloudinary configuration: {', '.join(missing)}")

        self.cloud_name = cloud_name
        self._api_key = api_key
        self._api_secret = api_secret

    @staticmethod
    def _normalize_rel_path(rel_path: str) -> str:
        clean = rel_path.replace("\\", "/").lstrip("/")
        parts = [p for p in clean.split("/") if p]
        if not parts or any(p in (".", "..") for p in parts):
            raise ValueError("Invalid storage path")
        return "/".join(parts)

    @classmethod
    def _to_public_id_and_format(cls, rel_path: str) -> tuple[str, str, str]:
        normalized = cls._normalize_rel_path(rel_path)
        if "." in normalized:
            public_id, ext = normalized.rsplit(".", 1)
            return normalized, public_id, ext.lower()
        return normalized, normalized, "webp"

    def save(self, rel_path: str, data: bytes) -> str:
        normalized, public_id, fmt = self._to_public_id_and_format(rel_path)
        try:
            cloudinary.uploader.upload(
                io.BytesIO(data),
                public_id=public_id,
                resource_type="image",
                format=fmt,
                overwrite=True,
                unique_filename=False,
                use_filename=False,
                cloud_name=self.cloud_name,
                api_key=self._api_key,
                api_secret=self._api_secret,
            )
        except (CloudinaryError, Exception) as exc:
            if isinstance(exc, ValueError):
                raise
            logger.error("Cloudinary upload failed for public_id %s", public_id)
            raise AppError(502, "STORAGE_ERROR", "Failed to store uploaded image.")
        return normalized

    def delete(self, rel_path: str) -> None:
        if not rel_path:
            return
        _, public_id, _ = self._to_public_id_and_format(rel_path)
        try:
            cloudinary.uploader.destroy(
                public_id,
                resource_type="image",
                invalidate=True,
                cloud_name=self.cloud_name,
                api_key=self._api_key,
                api_secret=self._api_secret,
            )
        except (CloudinaryError, Exception):
            logger.warning("Cloudinary delete failed for public_id %s", public_id)

    def url(self, rel_path: str | None) -> str | None:
        if not rel_path:
            return None
        _, public_id, fmt = self._to_public_id_and_format(rel_path)
        resolved_url, _ = cloudinary.utils.cloudinary_url(
            public_id,
            format=fmt,
            secure=True,
            cloud_name=self.cloud_name,
        )
        return resolved_url


def get_storage(app) -> StorageBackend:
    backend = (app.config.get("STORAGE_BACKEND") or "local").strip().lower()
    if backend == "cloudinary":
        return CloudinaryStorage(
            cloud_name=app.config.get("CLOUDINARY_CLOUD_NAME", ""),
            api_key=app.config.get("CLOUDINARY_API_KEY", ""),
            api_secret=app.config.get("CLOUDINARY_API_SECRET", ""),
        )
    if backend != "local":
        raise RuntimeError(f"Unsupported STORAGE_BACKEND: {backend}")
    return LocalStorage(
        upload_dir=app.config["UPLOAD_DIR"],
        url_prefix=app.config["UPLOAD_URL_PREFIX"],
    )
