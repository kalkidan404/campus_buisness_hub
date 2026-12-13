from flask import Blueprint, jsonify, request
from flask_login import current_user

from app.models import UserRole
from app.schemas.serializers import (
    serialize_activity_log,
    serialize_business_owner_view,
    serialize_category,
    serialize_review,
    serialize_review_report,
    serialize_user,
)
from app.services import admin_service
from app.utils.decorators import roles_required
from app.utils.errors import AppError
from app.utils.pagination import paginate_query, parse_pagination

bp = Blueprint("admin", __name__, url_prefix="/api/v1/admin")


def _json_body() -> dict:
    data = request.get_json(silent=True)
    if data is None or not isinstance(data, dict):
        raise AppError(400, "BAD_REQUEST", "Invalid JSON request body.")
    return data


@bp.get("/dashboard")
@roles_required(UserRole.ADMIN.value)
def dashboard():
    return jsonify(admin_service.get_dashboard_stats()), 200


@bp.get("/businesses")
@roles_required(UserRole.ADMIN.value)
def list_businesses():
    status = request.args.get("status")
    q = request.args.get("q")
    page, per_page = parse_pagination()
    query = admin_service.list_businesses(status=status, q=q)
    return jsonify(
        paginate_query(query, page, per_page, lambda b: serialize_business_owner_view(b, include_owner=True))
    ), 200


@bp.get("/businesses/<int:business_id>")
@roles_required(UserRole.ADMIN.value)
def get_business(business_id: int):
    biz = admin_service.get_business_detail(business_id)
    return jsonify(serialize_business_owner_view(biz, include_owner=True)), 200


@bp.post("/businesses/<int:business_id>/approve")
@roles_required(UserRole.ADMIN.value)
def approve_business(business_id: int):
    biz = admin_service.approve_business(current_user.id, business_id)
    return jsonify(serialize_business_owner_view(biz, include_owner=True)), 200


@bp.post("/businesses/<int:business_id>/reject")
@roles_required(UserRole.ADMIN.value)
def reject_business(business_id: int):
    biz = admin_service.reject_business(current_user.id, business_id, _json_body())
    return jsonify(serialize_business_owner_view(biz, include_owner=True)), 200


@bp.post("/businesses/<int:business_id>/suspend")
@roles_required(UserRole.ADMIN.value)
def suspend_business(business_id: int):
    biz = admin_service.suspend_business(current_user.id, business_id, _json_body())
    return jsonify(serialize_business_owner_view(biz, include_owner=True)), 200


@bp.post("/businesses/<int:business_id>/reinstate")
@roles_required(UserRole.ADMIN.value)
def reinstate_business(business_id: int):
    biz = admin_service.reinstate_business(current_user.id, business_id)
    return jsonify(serialize_business_owner_view(biz, include_owner=True)), 200


@bp.get("/users")
@roles_required(UserRole.ADMIN.value)
def list_users():
    role = request.args.get("role")
    is_active = request.args.get("is_active")
    q = request.args.get("q")
    page, per_page = parse_pagination()
    query = admin_service.list_users(role=role, is_active=is_active, q=q)
    return jsonify(paginate_query(query, page, per_page, lambda u: serialize_user(u, include_admin_fields=True))), 200


@bp.patch("/users/<int:user_id>")
@roles_required(UserRole.ADMIN.value)
def update_user(user_id: int):
    data = _json_body()
    if "is_active" not in data or not isinstance(data["is_active"], bool):
        raise AppError(422, "VALIDATION_ERROR", "is_active boolean is required.", {"is_active": "Must be a boolean."})
    user = admin_service.set_user_active(current_user.id, user_id, data["is_active"])
    return jsonify(serialize_user(user, include_admin_fields=True)), 200


@bp.get("/categories")
@roles_required(UserRole.ADMIN.value)
def list_categories():
    rows = admin_service.list_all_categories_with_counts()
    return jsonify([serialize_category(cat, business_count=cnt) for cat, cnt in rows]), 200


@bp.post("/categories")
@roles_required(UserRole.ADMIN.value)
def create_category():
    cat = admin_service.create_category(current_user.id, _json_body())
    return jsonify(serialize_category(cat, business_count=0)), 201


@bp.patch("/categories/<int:category_id>")
@roles_required(UserRole.ADMIN.value)
def update_category(category_id: int):
    cat = admin_service.update_category(current_user.id, category_id, _json_body())
    return jsonify(serialize_category(cat)), 200


@bp.delete("/categories/<int:category_id>")
@roles_required(UserRole.ADMIN.value)
def delete_category(category_id: int):
    admin_service.delete_category(current_user.id, category_id)
    return "", 204


@bp.get("/review-reports")
@roles_required(UserRole.ADMIN.value)
def list_review_reports():
    status = request.args.get("status", "open")
    page, per_page = parse_pagination()
    query = admin_service.list_review_reports(status=status)
    return jsonify(paginate_query(query, page, per_page, serialize_review_report)), 200


@bp.post("/review-reports/<int:report_id>/dismiss")
@roles_required(UserRole.ADMIN.value)
def dismiss_report(report_id: int):
    rep = admin_service.dismiss_report(current_user.id, report_id)
    return jsonify(serialize_review_report(rep)), 200


@bp.post("/review-reports/<int:report_id>/uphold")
@roles_required(UserRole.ADMIN.value)
def uphold_report(report_id: int):
    rep = admin_service.uphold_report(current_user.id, report_id)
    return jsonify(serialize_review_report(rep)), 200


@bp.post("/reviews/<int:review_id>/hide")
@roles_required(UserRole.ADMIN.value)
def hide_review(review_id: int):
    rev = admin_service.hide_review(current_user.id, review_id)
    return jsonify(serialize_review(rev)), 200


@bp.post("/reviews/<int:review_id>/restore")
@roles_required(UserRole.ADMIN.value)
def restore_review(review_id: int):
    rev = admin_service.restore_review(current_user.id, review_id)
    return jsonify(serialize_review(rev)), 200


@bp.get("/activity")
@roles_required(UserRole.ADMIN.value)
def list_activity():
    action = request.args.get("action")
    entity_type = request.args.get("entity_type")
    page, per_page = parse_pagination(default_per_page=25)
    query = admin_service.list_activity_logs(action=action, entity_type=entity_type)
    return jsonify(paginate_query(query, page, per_page, serialize_activity_log)), 200
