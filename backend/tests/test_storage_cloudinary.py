import io
from unittest.mock import MagicMock

import pytest
from cloudinary.exceptions import Error as CloudinaryError
from PIL import Image
from werkzeug.datastructures import FileStorage

from app import create_app
from app.extensions import db
from app.models import Business, BusinessImage, BusinessStatus, Category, User, UserRole
from app.schemas.serializers import serialize_business_detail
from app.utils.errors import AppError
from app.utils.images import delete_image_variants, image_urls, process_and_save_image
from app.utils.storage import CloudinaryStorage, LocalStorage, get_storage


def _make_png_filestorage(filename: str = "sample.png") -> FileStorage:
    buf = io.BytesIO()
    Image.new("RGB", (64, 64), color=(120, 80, 200)).save(buf, format="PNG")
    buf.seek(0)
    return FileStorage(stream=buf, filename=filename, content_type="image/png")


def test_local_storage_compatibility(tmp_path):
    storage = LocalStorage(upload_dir=str(tmp_path), url_prefix="/uploads")
    rel = storage.save("logos/abc_thumb.webp", b"webpdata")
    assert rel == "logos/abc_thumb.webp"
    assert (tmp_path / "logos" / "abc_thumb.webp").read_bytes() == b"webpdata"
    assert storage.url(rel) == "/uploads/logos/abc_thumb.webp"
    assert storage.url(None) is None

    with pytest.raises(ValueError, match="Invalid storage path"):
        storage.save("../escape.webp", b"bad")

    storage.delete(rel)
    assert not (tmp_path / "logos" / "abc_thumb.webp").exists()


def test_storage_backend_selection(monkeypatch, tmp_path):
    monkeypatch.setenv("UPLOAD_DIR", str(tmp_path))
    dev_app = create_app("development")
    assert isinstance(get_storage(dev_app), LocalStorage)

    test_app = create_app("testing")
    assert isinstance(get_storage(test_app), LocalStorage)

    monkeypatch.setenv("SECRET_KEY", "prod-secret-key-for-storage-test-12345")
    monkeypatch.setenv("DATABASE_URL", "sqlite:///:memory:")
    monkeypatch.setenv("STORAGE_BACKEND", "cloudinary")
    monkeypatch.setenv("CLOUDINARY_CLOUD_NAME", "demo-cloud")
    monkeypatch.setenv("CLOUDINARY_API_KEY", "demo-api-key")
    monkeypatch.setenv("CLOUDINARY_API_SECRET", "demo-api-secret")

    prod_app = create_app("production")
    storage = get_storage(prod_app)
    assert isinstance(storage, CloudinaryStorage)
    assert storage.cloud_name == "demo-cloud"


def test_production_requires_cloudinary_and_validates_all_vars(monkeypatch):
    monkeypatch.setenv("SECRET_KEY", "prod-secret-key-for-storage-test-12345")
    monkeypatch.setenv("DATABASE_URL", "sqlite:///:memory:")

    monkeypatch.setenv("STORAGE_BACKEND", "local")
    with pytest.raises(RuntimeError, match="STORAGE_BACKEND must be set to 'cloudinary'"):
        create_app("production")

    monkeypatch.setenv("STORAGE_BACKEND", "cloudinary")
    monkeypatch.setenv("CLOUDINARY_CLOUD_NAME", "demo-cloud")
    monkeypatch.delenv("CLOUDINARY_API_KEY", raising=False)
    monkeypatch.delenv("CLOUDINARY_API_SECRET", raising=False)

    with pytest.raises(RuntimeError) as exc_info:
        create_app("production")
    msg = str(exc_info.value)
    assert "CLOUDINARY_API_KEY" in msg
    assert "CLOUDINARY_API_SECRET" in msg
    assert "demo-api-secret" not in msg


def test_cloudinary_upload_variants_secure_urls_and_delete(app, monkeypatch):
    mock_upload = MagicMock(return_value={"secure_url": "https://res.cloudinary.com/demo-cloud/image/upload/x.webp"})
    mock_destroy = MagicMock(return_value={"result": "ok"})
    monkeypatch.setattr("cloudinary.uploader.upload", mock_upload)
    monkeypatch.setattr("cloudinary.uploader.destroy", mock_destroy)

    cloud_storage = CloudinaryStorage(
        cloud_name="demo-cloud",
        api_key="demo-key",
        api_secret="demo-secret",
    )
    monkeypatch.setattr("app.utils.images.get_storage", lambda _app: cloud_storage)

    with app.app_context():
        base_rel = process_and_save_image(_make_png_filestorage(), folder="listings")
        assert base_rel.startswith("listings/")
        assert base_rel.endswith(".webp")
        assert mock_upload.call_count == 3

        public_ids = [call.kwargs["public_id"] for call in mock_upload.call_args_list]
        assert any(pid.endswith("_thumb") for pid in public_ids)
        assert any(pid.endswith("_card") for pid in public_ids)
        assert any(pid.endswith("_full") for pid in public_ids)
        assert all(call.kwargs["format"] == "webp" for call in mock_upload.call_args_list)

        urls = image_urls(base_rel)
        assert set(urls.keys()) == {"thumb", "card", "full"}
        assert all(u.startswith("https://res.cloudinary.com/demo-cloud/image/upload/") for u in urls.values())
        assert all(u.endswith(".webp") for u in urls.values())

        delete_image_variants(base_rel)
        assert mock_destroy.call_count == 3


def test_cloudinary_upload_failure_cleans_up_partial_variants(app, monkeypatch):
    call_count = {"n": 0}

    def upload_side_effect(*args, **kwargs):
        call_count["n"] += 1
        if call_count["n"] == 3:
            raise CloudinaryError("Upload failed")
        return {"secure_url": "https://res.cloudinary.com/demo-cloud/image/upload/ok.webp"}

    mock_upload = MagicMock(side_effect=upload_side_effect)
    mock_destroy = MagicMock(return_value={"result": "ok"})
    monkeypatch.setattr("cloudinary.uploader.upload", mock_upload)
    monkeypatch.setattr("cloudinary.uploader.destroy", mock_destroy)

    cloud_storage = CloudinaryStorage(
        cloud_name="demo-cloud",
        api_key="demo-key",
        api_secret="demo-secret",
    )
    monkeypatch.setattr("app.utils.images.get_storage", lambda _app: cloud_storage)

    with app.app_context():
        with pytest.raises(AppError) as exc_info:
            process_and_save_image(_make_png_filestorage(), folder="gallery")
        assert exc_info.value.status_code == 502
        assert exc_info.value.code == "STORAGE_ERROR"
        # First 2 uploaded variants must be cleaned up when the 3rd fails
        assert mock_destroy.call_count == 2


def test_existing_db_image_paths_resolve_to_cloudinary_urls(app, monkeypatch):
    cloud_storage = CloudinaryStorage(
        cloud_name="demo-cloud",
        api_key="demo-key",
        api_secret="demo-secret",
    )
    monkeypatch.setattr("app.utils.images.get_storage", lambda _app: cloud_storage)

    with app.app_context():
        cat = Category.query.first()
        owner = User(
            full_name="Owner User",
            email="cloudowner@aau.edu.et",
            password_hash="hashed",
            role=UserRole.OWNER.value,
            is_active=True,
        )
        db.session.add(owner)
        db.session.flush()

        biz = Business(
            owner_id=owner.id,
            category_id=cat.id,
            name="Cloud Test Biz",
            description="Testing existing DB paths with Cloudinary URLs",
            location_description="4 Kilo Main Gate",
            contact_phone="+251911000000",
            logo_path="logos/existing123.webp",
            cover_path="covers/existing456.webp",
            status=BusinessStatus.APPROVED.value,
        )
        db.session.add(biz)
        db.session.flush()
        db.session.add(BusinessImage(business_id=biz.id, file_path="gallery/existing789.webp", sort_order=0))
        db.session.commit()

        payload = serialize_business_detail(biz)
        assert payload["logo_url"] == (
            "https://res.cloudinary.com/demo-cloud/image/upload/v1/logos/existing123_thumb.webp"
        )
        assert payload["cover_url"] == (
            "https://res.cloudinary.com/demo-cloud/image/upload/v1/covers/existing456_full.webp"
        )
        assert payload["gallery"][0]["urls"]["thumb"] == (
            "https://res.cloudinary.com/demo-cloud/image/upload/v1/gallery/existing789_thumb.webp"
        )
