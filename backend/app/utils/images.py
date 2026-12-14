import io
import uuid
from PIL import Image, ImageOps, UnidentifiedImageError
from flask import current_app

from app.utils.errors import AppError
from app.utils.storage import get_storage

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
MAX_DIMENSION = 6000
DERIVED_SIZES = {
    "thumb": 320,
    "card": 640,
    "full": 1600,
}


def _detect_magic_format(data: bytes) -> str | None:
    if len(data) < 12:
        return None
    if data[:3] == b"\xff\xd8\xff":
        return "JPEG"
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return "PNG"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "WEBP"
    return None


def process_and_save_image(file_storage, folder: str = "images") -> str:
    """
    Validate magic bytes, size <= 5 MB, dimensions <= 6000x6000,
    re-encode with Pillow (stripping EXIF) into thumb/card/full WebP/JPEG variants,
    and return the base relative path (e.g. 'images/<uuid>').
    """
    if file_storage is None or not getattr(file_storage, "filename", ""):
        raise AppError(422, "VALIDATION_ERROR", "Image file is required.", {"file": "Image file is required."})

    raw = file_storage.read()
    max_bytes = current_app.config.get("MAX_UPLOAD_MB", 5) * 1024 * 1024
    if len(raw) > max_bytes:
        raise AppError(413, "FILE_TOO_LARGE", "Uploaded file exceeds the 5 MB limit.")

    magic_fmt = _detect_magic_format(raw)
    if magic_fmt not in ALLOWED_FORMATS:
        raise AppError(415, "UNSUPPORTED_MEDIA", "Only JPEG, PNG, and WebP images are supported.")

    try:
        img = Image.open(io.BytesIO(raw))
        img.verify()
        img = Image.open(io.BytesIO(raw))
    except (UnidentifiedImageError, Exception):
        raise AppError(415, "UNSUPPORTED_MEDIA", "Invalid or corrupted image file.")

    if img.format not in ALLOWED_FORMATS:
        raise AppError(415, "UNSUPPORTED_MEDIA", "Only JPEG, PNG, and WebP images are supported.")

    width, height = img.size
    if width > MAX_DIMENSION or height > MAX_DIMENSION or width < 1 or height < 1:
        raise AppError(
            422,
            "VALIDATION_ERROR",
            "Image dimensions must be between 1x1 and 6000x6000 pixels.",
            {"file": "Image dimensions exceed 6000x6000 pixels."},
        )

    # Transpose according to EXIF orientation before stripping EXIF
    img = ImageOps.exif_transpose(img)
    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        out_ext = "webp"
        out_fmt = "WEBP"
    else:
        img = img.convert("RGB")
        out_ext = "webp"
        out_fmt = "WEBP"

    storage = get_storage(current_app)
    base_id = uuid.uuid4().hex
    base_rel = f"{folder}/{base_id}.{out_ext}"
    saved_paths: list[str] = []

    try:
        for size_name, max_w in DERIVED_SIZES.items():
            variant = img.copy()
            if variant.width > max_w or variant.height > max_w:
                variant.thumbnail((max_w, max_w), Image.Resampling.LANCZOS)
            buf = io.BytesIO()
            variant.save(buf, format=out_fmt, quality=85, method=4)
            rel_path = f"{folder}/{base_id}_{size_name}.{out_ext}"
            storage.save(rel_path, buf.getvalue())
            saved_paths.append(rel_path)
    except Exception:
        for saved_path in saved_paths:
            try:
                storage.delete(saved_path)
            except Exception:
                pass
        raise

    return base_rel


def image_urls(base_rel: str | None) -> dict[str, str] | None:
    if not base_rel:
        return None
    storage = get_storage(current_app)
    if "." in base_rel:
        stem, ext = base_rel.rsplit(".", 1)
        return {
            size_name: storage.url(f"{stem}_{size_name}.{ext}")
            for size_name in DERIVED_SIZES
        }
    return {size_name: storage.url(base_rel) for size_name in DERIVED_SIZES}


def delete_image_variants(base_rel: str | None) -> None:
    if not base_rel or "." not in base_rel:
        return
    storage = get_storage(current_app)
    stem, ext = base_rel.rsplit(".", 1)
    for size_name in DERIVED_SIZES:
        storage.delete(f"{stem}_{size_name}.{ext}")
