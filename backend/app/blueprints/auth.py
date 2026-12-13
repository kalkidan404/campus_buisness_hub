from flask import Blueprint, g, jsonify, request
from flask_login import current_user
from flask_wtf.csrf import generate_csrf

from app.extensions import limiter
from app.schemas.serializers import serialize_user
from app.services import auth_service
from app.utils.decorators import login_required_api
from app.utils.errors import AppError

bp = Blueprint("auth", __name__, url_prefix="/api/v1/auth")


def _json_body() -> dict:
    data = request.get_json(silent=True)
    if data is None or not isinstance(data, dict):
        raise AppError(400, "BAD_REQUEST", "Invalid JSON request body.")
    return data


@bp.get("/csrf")
def get_csrf():
    g.pop("csrf_token", None)
    return jsonify({"csrf_token": generate_csrf()}), 200


@bp.post("/register")
@limiter.limit("5 per minute")
def register():
    user = auth_service.register_user(_json_body())
    return jsonify(serialize_user(user, include_business_status=True)), 201


@bp.post("/login")
@limiter.limit("10 per minute")
def login():
    user = auth_service.login_with_credentials(_json_body())
    return jsonify(serialize_user(user, include_business_status=True)), 200


@bp.post("/logout")
@login_required_api
def logout():
    auth_service.logout_current_user()
    return "", 204


@bp.get("/me")
@login_required_api
def me():
    return jsonify(serialize_user(current_user, include_business_status=True)), 200
