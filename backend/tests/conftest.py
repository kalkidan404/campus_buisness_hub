import os
import tempfile
import pytest

os.environ.setdefault("TEST_DATABASE_URL", "sqlite:///:memory:")

from app import create_app  # noqa: E402
from app.extensions import db  # noqa: E402
from scripts.seed import seed_database  # noqa: E402


@pytest.fixture()
def app():
    upload_dir = tempfile.mkdtemp(prefix="cbh_test_uploads_")
    os.environ["UPLOAD_DIR"] = upload_dir

    app = create_app("testing")
    app.config["SQLALCHEMY_DATABASE_URI"] = os.environ["TEST_DATABASE_URL"]
    app.config["UPLOAD_DIR"] = upload_dir
    app.config["RATELIMIT_ENABLED"] = False

    with app.app_context():
        db.create_all()
        seed_database()

    yield app

    with app.app_context():
        db.session.remove()
        db.drop_all()


@pytest.fixture()
def client(app):
    return app.test_client()


def get_csrf(client):
    resp = client.get("/api/v1/auth/csrf")
    assert resp.status_code == 200
    return resp.get_json()["csrf_token"]


def api_post(client, path, json_data=None, data=None, content_type=None):
    token = get_csrf(client)
    headers = {"X-CSRF-Token": token}
    if json_data is not None:
        return client.post(path, json=json_data, headers=headers)
    return client.post(path, data=data, headers=headers, content_type=content_type)


def api_patch(client, path, json_data):
    token = get_csrf(client)
    return client.patch(path, json=json_data, headers={"X-CSRF-Token": token})


def api_delete(client, path):
    token = get_csrf(client)
    return client.delete(path, headers={"X-CSRF-Token": token})
