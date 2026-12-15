import os
from datetime import timedelta


def _normalize_database_url(url: str) -> str:
    """Ensure PostgreSQL URLs use the psycopg (v3) SQLAlchemy driver."""
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url[len("postgresql://"):]
    return url


def _parse_cors_origins(raw: str | None, default: list[str]) -> list[str]:
    """Parse comma-separated CORS origins, rejecting wildcards for credentialed requests."""
    if raw is None:
        return list(default)
    origins = [o.strip().rstrip("/") for o in raw.split(",") if o.strip()]
    return [o for o in origins if o != "*"]


class BaseConfig:
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-key-change-in-prod")
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_DATABASE_URI = _normalize_database_url(
        os.environ.get(
            "DATABASE_URL",
            "postgresql+psycopg://postgres:postgres@localhost:5432/cbh_dev",
        )
    )
    SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True}
    SESSION_COOKIE_HTTPONLY = True
    SESSION_COOKIE_SAMESITE = os.environ.get("SESSION_COOKIE_SAMESITE", "Lax")
    SESSION_COOKIE_SECURE = os.environ.get("SESSION_COOKIE_SECURE", "false").lower() == "true"
    PERMANENT_SESSION_LIFETIME = timedelta(days=7)
    WTF_CSRF_HEADERS = ["X-CSRF-Token"]
    WTF_CSRF_TIME_LIMIT = None
    WTF_CSRF_SSL_STRICT = False
    CORS_ORIGINS = _parse_cors_origins(
        os.environ.get("CORS_ORIGINS"),
        ["http://localhost:5173", "http://127.0.0.1:5173"],
    )
    UPLOAD_DIR = os.path.abspath(os.environ.get("UPLOAD_DIR", "./uploads"))
    UPLOAD_URL_PREFIX = os.environ.get("UPLOAD_URL_PREFIX", "/uploads")
    SERVE_UPLOADS = os.environ.get("SERVE_UPLOADS", "false").lower() == "true"
    STORAGE_BACKEND = os.environ.get("STORAGE_BACKEND", "local").strip().lower()
    CLOUDINARY_CLOUD_NAME = os.environ.get("CLOUDINARY_CLOUD_NAME", "").strip()
    CLOUDINARY_API_KEY = os.environ.get("CLOUDINARY_API_KEY", "").strip()
    CLOUDINARY_API_SECRET = os.environ.get("CLOUDINARY_API_SECRET", "").strip()
    MAX_UPLOAD_MB = int(os.environ.get("MAX_UPLOAD_MB", "5"))
    MAX_CONTENT_LENGTH = MAX_UPLOAD_MB * 1024 * 1024
    RATELIMIT_STORAGE_URI = os.environ.get("RATELIMIT_STORAGE_URI", "memory://")
    RATELIMIT_HEADERS_ENABLED = True
    TIMEZONE = os.environ.get("TIMEZONE", "Africa/Addis_Ababa")
    LOG_LEVEL = os.environ.get("LOG_LEVEL", "INFO")


class DevelopmentConfig(BaseConfig):
    DEBUG = True
    SERVE_UPLOADS = True
    STORAGE_BACKEND = "local"


class TestingConfig(BaseConfig):
    TESTING = True
    SERVE_UPLOADS = True
    STORAGE_BACKEND = "local"
    SQLALCHEMY_DATABASE_URI = _normalize_database_url(
        os.environ.get(
            "TEST_DATABASE_URL",
            "postgresql+psycopg://postgres:postgres@localhost:5432/cbh_test",
        )
    )
    RATELIMIT_ENABLED = True
    SESSION_COOKIE_SECURE = False


class ProductionConfig(BaseConfig):
    DEBUG = False
    SESSION_COOKIE_SECURE = True

    def __init__(self):
        secret = os.environ.get("SECRET_KEY")
        if not secret or secret == "change-me-to-a-long-random-string":
            raise RuntimeError("SECRET_KEY must be set in production")
        self.SECRET_KEY = secret
        self.SQLALCHEMY_DATABASE_URI = _normalize_database_url(
            os.environ.get("DATABASE_URL", BaseConfig.SQLALCHEMY_DATABASE_URI)
        )
        self.CORS_ORIGINS = _parse_cors_origins(os.environ.get("CORS_ORIGINS"), [])
        self.SERVE_UPLOADS = os.environ.get("SERVE_UPLOADS", "false").lower() == "true"
        self.SESSION_COOKIE_SAMESITE = os.environ.get("SESSION_COOKIE_SAMESITE", "Lax")
        self.CLOUDINARY_CLOUD_NAME = os.environ.get("CLOUDINARY_CLOUD_NAME", "").strip()
        self.CLOUDINARY_API_KEY = os.environ.get("CLOUDINARY_API_KEY", "").strip()
        self.CLOUDINARY_API_SECRET = os.environ.get("CLOUDINARY_API_SECRET", "").strip()

        storage_backend = os.environ.get("STORAGE_BACKEND", "cloudinary").strip().lower()
        if storage_backend != "cloudinary":
            raise RuntimeError("STORAGE_BACKEND must be set to 'cloudinary' in production")
        self.STORAGE_BACKEND = "cloudinary"

        missing_cloudinary = [
            name
            for name, val in [
                ("CLOUDINARY_CLOUD_NAME", self.CLOUDINARY_CLOUD_NAME),
                ("CLOUDINARY_API_KEY", self.CLOUDINARY_API_KEY),
                ("CLOUDINARY_API_SECRET", self.CLOUDINARY_API_SECRET),
            ]
            if not val
        ]
        if missing_cloudinary:
            raise RuntimeError(
                f"Missing required Cloudinary configuration in production: {', '.join(missing_cloudinary)}"
            )


CONFIG_MAP = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}
