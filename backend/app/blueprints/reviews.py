from flask import Blueprint, jsonify, request
from flask_login import current_user

from app.extensions import limiter
from app.models import UserRole
from app.schemas.serializers import serialize_review
from app.services import review_service
from app.utils.decorators import roles_required
from app.utils.errors import AppError

bp = Blueprint("reviews", __name__, url_prefix="/api/v1")


def _json_body() -> dict:
    data = request.get_json(silent=True)
    if data is None or not isinstance(data, dict):
        raise AppError(400, "BAD_REQUEST", "Invalid JSON request body.")
    return data


@bp.post("/businesses/<int:business_id>/reviews")
@roles_required(UserRole.STUDENT.value)
@limiter.limit("20 per hour", key_func=lambda: f"user:{current_user.id}")
def create_review(business_id: int):
    rev = review_service.create_review(current_user.id, business_id, _json_body())
    return jsonify(serialize_review(rev, current_user.id)), 201


@bp.patch("/reviews/<int:review_id>")
@roles_required(UserRole.STUDENT.value)
def update_review(review_id: int):
    rev = review_service.update_review(current_user.id, review_id, _json_body())
    return jsonify(serialize_review(rev, current_user.id)), 200


@bp.post("/reviews/<int:review_id>/report")
@roles_required(UserRole.STUDENT.value)
@limiter.limit("20 per hour", key_func=lambda: f"user:{current_user.id}")
def report_review(review_id: int):
    rep = review_service.report_review(current_user.id, review_id, _json_body())
    status_val = rep.status.value if hasattr(rep.status, "value") else rep.status
    return jsonify({"id": rep.id, "status": status_val}), 201
