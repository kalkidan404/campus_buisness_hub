from flask import Blueprint, jsonify, request
from flask_login import current_user

from app.schemas.serializers import serialize_notification
from app.services import notification_service
from app.utils.decorators import login_required_api
from app.utils.pagination import paginate_query, parse_pagination

bp = Blueprint("notifications", __name__, url_prefix="/api/v1/notifications")


@bp.get("")
@login_required_api
def list_notifications():
    unread_only = request.args.get("unread_only", "false").lower() == "true"
    page, per_page = parse_pagination()
    query, unread_count = notification_service.list_notifications(current_user, unread_only=unread_only)
    paged = paginate_query(query, page, per_page, serialize_notification)
    paged["unread_count"] = unread_count
    return jsonify(paged), 200


@bp.post("/<int:notification_id>/read")
@login_required_api
def mark_read(notification_id: int):
    notif = notification_service.mark_read(current_user, notification_id)
    return jsonify(serialize_notification(notif)), 200


@bp.post("/read-all")
@login_required_api
def mark_all_read():
    notification_service.mark_all_read(current_user)
    return "", 204
