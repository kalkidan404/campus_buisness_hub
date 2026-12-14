import os
from flask import Flask, send_from_directory
from werkzeug.middleware.proxy_fix import ProxyFix

from app.config import CONFIG_MAP
from app.extensions import cors, csrf, db, limiter, login_manager, migrate
from app.models import User
from app.utils.errors import AppError, register_error_handlers


def create_app(config_name: str | None = None) -> Flask:
    app = Flask(__name__)
    env_name = config_name or os.environ.get("APP_ENV", "development")
    cfg = CONFIG_MAP.get(env_name, CONFIG_MAP["development"])
    if env_name == "production":
        app.config.from_object(cfg())
        app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1, x_prefix=1)
    else:
        app.config.from_object(cfg)

    os.makedirs(app.config["UPLOAD_DIR"], exist_ok=True)

    db.init_app(app)
    migrate.init_app(app, db)
    login_manager.init_app(app)
    csrf.init_app(app)
    limiter.init_app(app)
    cors.init_app(
        app,
        resources={
            r"/api/*": {"origins": app.config.get("CORS_ORIGINS", [])},
            r"/uploads/*": {"origins": app.config.get("CORS_ORIGINS", [])},
        },
        supports_credentials=True,
        allow_headers=["Content-Type", "X-CSRF-Token"],
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    )

    @login_manager.user_loader
    def load_user(user_id: str):
        try:
            user = db.session.get(User, int(user_id))
        except (TypeError, ValueError):
            return None
        if not user or not user.is_active:
            return None
        return user

    @login_manager.unauthorized_handler
    def unauthorized():
        raise AppError(401, "UNAUTHENTICATED", "Authentication required.")

    register_error_handlers(app)

    from app.blueprints.auth import bp as auth_bp
    from app.blueprints.users import bp as users_bp
    from app.blueprints.discovery import bp as discovery_bp
    from app.blueprints.owner import bp as owner_bp
    from app.blueprints.bookings import bp as bookings_bp
    from app.blueprints.reviews import bp as reviews_bp
    from app.blueprints.notifications import bp as notifications_bp
    from app.blueprints.admin import bp as admin_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(users_bp)
    app.register_blueprint(discovery_bp)
    app.register_blueprint(owner_bp)
    app.register_blueprint(bookings_bp)
    app.register_blueprint(reviews_bp)
    app.register_blueprint(notifications_bp)
    app.register_blueprint(admin_bp)

    # Serve uploads when enabled (dev/test by default, or production with persistent disk)
    if app.config.get("SERVE_UPLOADS"):
        prefix = app.config["UPLOAD_URL_PREFIX"].rstrip("/")

        @app.get(f"{prefix}/<path:filename>")
        def serve_upload(filename: str):
            resp = send_from_directory(app.config["UPLOAD_DIR"], filename)
            resp.headers["X-Content-Type-Options"] = "nosniff"
            return resp

    @app.after_request
    def add_security_headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.headers.setdefault(
            "Content-Security-Policy",
            "default-src 'self'; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
            "font-src 'self' https://fonts.gstatic.com; "
            "img-src 'self' data:; "
            "connect-src 'self'; "
            "frame-ancestors 'none'",
        )
        if env_name == "production":
            response.headers.setdefault("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
        return response

    from scripts.seed import register_cli_commands

    register_cli_commands(app)

    return app
