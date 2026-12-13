from flask import Blueprint, jsonify, request
from flask_login import current_user

from app.extensions import limiter
from app.models import UserRole
from app.schemas.serializers import serialize_booking
from app.services import booking_service
from app.utils.decorators import roles_required
from app.utils.errors import AppError
from app.utils.pagination import paginate_query, parse_pagination

bp = Blueprint("bookings", __name__, url_prefix="/api/v1/bookings")


def _json_body() -> dict:
    data = request.get_json(silent=True)
    if data is None or not isinstance(data, dict):
        raise AppError(400, "BAD_REQUEST", "Invalid JSON request body.")
    return data


@bp.post("")
@roles_required(UserRole.STUDENT.value)
@limiter.limit("20 per hour", key_func=lambda: f"user:{current_user.id}")
def create_booking():
    booking = booking_service.create_booking(current_user.id, _json_body())
    return jsonify(serialize_booking(booking, owner_view=False)), 201


@bp.get("")
@roles_required(UserRole.STUDENT.value)
def list_my_bookings():
    status = request.args.get("status")
    page, per_page = parse_pagination()
    query = booking_service.list_student_bookings(current_user.id, status=status)
    return jsonify(paginate_query(query, page, per_page, lambda b: serialize_booking(b, owner_view=False))), 200


@bp.post("/<int:booking_id>/cancel")
@roles_required(UserRole.STUDENT.value)
def cancel_booking(booking_id: int):
    booking = booking_service.cancel_booking(current_user.id, booking_id)
    return jsonify(serialize_booking(booking, owner_view=False)), 200
