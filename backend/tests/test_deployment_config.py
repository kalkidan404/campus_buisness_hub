import pytest
from werkzeug.middleware.proxy_fix import ProxyFix

from app import create_app
from app.config import _normalize_database_url, _parse_cors_origins


def test_normalize_database_url():
    assert _normalize_database_url("postgres://u:p@h/db") == "postgresql+psycopg://u:p@h/db"
    assert _normalize_database_url("postgresql://u:p@h/db") == "postgresql+psycopg://u:p@h/db"
    assert _normalize_database_url("postgresql+psycopg://u:p@h/db") == "postgresql+psycopg://u:p@h/db"
    assert _normalize_database_url("sqlite:///:memory:") == "sqlite:///:memory:"


def test_parse_cors_origins_rejects_wildcard():
    assert _parse_cors_origins("*, https://app.example.com/", []) == ["https://app.example.com"]
    assert _parse_cors_origins(None, ["http://localhost:5173"]) == ["http://localhost:5173"]


def test_production_config_requires_secret_key(monkeypatch):
    monkeypatch.delenv("SECRET_KEY", raising=False)
    with pytest.raises(RuntimeError, match="SECRET_KEY"):
        create_app("production")

    monkeypatch.setenv("SECRET_KEY", "change-me-to-a-long-random-string")
    with pytest.raises(RuntimeError, match="SECRET_KEY"):
        create_app("production")


def test_production_app_security_cors_and_health(monkeypatch):
    monkeypatch.setenv("SECRET_KEY", "a-very-long-and-random-production-secret-key-value")
    monkeypatch.setenv("DATABASE_URL", "sqlite:///:memory:")
    monkeypatch.setenv("CORS_ORIGINS", "https://frontend.example.com")
    monkeypatch.setenv("STORAGE_BACKEND", "cloudinary")
    monkeypatch.setenv("CLOUDINARY_CLOUD_NAME", "demo-cloud")
    monkeypatch.setenv("CLOUDINARY_API_KEY", "demo-api-key")
    monkeypatch.setenv("CLOUDINARY_API_SECRET", "demo-api-secret")

    prod_app = create_app("production")
    assert prod_app.config["DEBUG"] is False
    assert prod_app.config["SESSION_COOKIE_SECURE"] is True
    assert prod_app.config["SESSION_COOKIE_HTTPONLY"] is True
    assert prod_app.config["SESSION_COOKIE_SAMESITE"] == "Lax"
    assert isinstance(prod_app.wsgi_app, ProxyFix)

    client = prod_app.test_client()

    # Allowed origin receives CORS headers + credentials
    resp = client.get("/api/v1/health", headers={"Origin": "https://frontend.example.com"})
    assert resp.status_code == 200
    assert resp.get_json() == {"status": "ok"}
    assert resp.headers.get("Access-Control-Allow-Origin") == "https://frontend.example.com"
    assert resp.headers.get("Access-Control-Allow-Credentials") == "true"
    assert "Strict-Transport-Security" in resp.headers

    # Disallowed origin does not receive Access-Control-Allow-Origin
    resp_other = client.get("/api/v1/health", headers={"Origin": "https://evil.example.com"})
    assert resp_other.status_code == 200
    assert resp_other.headers.get("Access-Control-Allow-Origin") is None
