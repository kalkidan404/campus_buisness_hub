from flask import Blueprint, jsonify, request
from flask_login import current_user

from app.schemas.serializers import serialize_user
from app.services import auth_service
from app.utils.decorators import login_required_api
from app.utils.errors import AppError

bp = Blueprint("users", __name__, url_prefix="/api/v1/users")


def _json_body() -> dict:
    data = request.get_json(silent=True)
    if data is None or not isinstance(data, dict):
        raise AppError(400, "BAD_REQUEST", "Invalid JSON request body.")
    return data


@bp.patch("/me")
@login_required_api
def update_me():
    user = auth_service.update_profile(current_user, _json_body())
    return jsonify(serialize_user(user, include_business_status=True)), 200


@bp.post("/me/password")
@login_required_api
def update_password():
    auth_service.change_password(current_user, _json_body())
    return "", 204
