import os
from abc import ABC, abstractmethod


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


def get_storage(app) -> StorageBackend:
    return LocalStorage(
        upload_dir=app.config["UPLOAD_DIR"],
        url_prefix=app.config["UPLOAD_URL_PREFIX"],
    )
