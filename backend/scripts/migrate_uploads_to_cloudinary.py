import os
import sys

from dotenv import load_dotenv


def migrate_uploads() -> int:
    """
    Safely upload local image files from UPLOAD_DIR to Cloudinary.

    - Preserves exact relative paths as Cloudinary public_ids (without extension).
    - Does NOT modify database records.
    - Does NOT delete local files.
    - Supports reruns without creating duplicates (overwrite=False).
    """
    backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    sys.path.insert(0, backend_dir)
    load_dotenv(os.path.join(backend_dir, ".env"))

    import cloudinary.uploader
    from cloudinary.exceptions import Error as CloudinaryError

    cloud_name = os.environ.get("CLOUDINARY_CLOUD_NAME", "").strip()
    api_key = os.environ.get("CLOUDINARY_API_KEY", "").strip()
    api_secret = os.environ.get("CLOUDINARY_API_SECRET", "").strip()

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
        print(f"ERROR: Missing required Cloudinary environment variables: {', '.join(missing)}")
        return 1

    upload_dir = os.path.abspath(os.environ.get("UPLOAD_DIR", os.path.join(backend_dir, "uploads")))
    if not os.path.isdir(upload_dir):
        print(f"Upload directory does not exist: {upload_dir}")
        return 0

    files: list[tuple[str, str]] = []
    for root, _, filenames in os.walk(upload_dir):
        for fname in sorted(filenames):
            if fname.startswith("."):
                continue
            full_path = os.path.join(root, fname)
            rel_path = os.path.relpath(full_path, upload_dir).replace("\\", "/")
            files.append((full_path, rel_path))

    uploaded = 0
    skipped = 0
    failed = 0

    for full_path, rel_path in files:
        if "." in rel_path:
            public_id, ext = rel_path.rsplit(".", 1)
            fmt = ext.lower()
        else:
            public_id, fmt = rel_path, "webp"

        try:
            result = cloudinary.uploader.upload(
                full_path,
                public_id=public_id,
                resource_type="image",
                format=fmt,
                overwrite=False,
                unique_filename=False,
                use_filename=False,
                cloud_name=cloud_name,
                api_key=api_key,
                api_secret=api_secret,
            )
            if result.get("existing"):
                skipped += 1
            else:
                uploaded += 1
        except (CloudinaryError, Exception):
            failed += 1
            print(f"FAILED: {rel_path}")

    print(
        f"Cloudinary migration summary: total={len(files)}, "
        f"uploaded={uploaded}, skipped={skipped}, failed={failed}"
    )
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(migrate_uploads())
