from app.extensions import db
from app.models import Notification, NotificationType, UserRole
from app.utils.errors import AppError


def create_notification(
    user_id: int,
    notif_type: NotificationType,
    title: str,
    message: str,
    related_type: str | None = None,
    related_id: int | None = None,
) -> Notification:
    notif = Notification(
        user_id=user_id,
        type=notif_type.value if hasattr(notif_type, "value") else notif_type,
        title=title[:100],
        message=message[:300],
        related_type=related_type,
        related_id=related_id,
    )
    db.session.add(notif)
    return notif


def list_notifications(user, unread_only: bool = False):
    role_val = user.role.value if hasattr(user.role, "value") else user.role
    if role_val == UserRole.ADMIN.value:
        # INC-003: administrators have no notifications in v1
        return Notification.query.filter(Notification.id == -1), 0

    query = Notification.query.filter_by(user_id=user.id)
    unread_count = query.filter_by(is_read=False).count()
    if unread_only:
        query = query.filter_by(is_read=False)
    query = query.order_by(Notification.created_at.desc(), Notification.id.desc())
    return query, unread_count


def mark_read(user, notification_id: int) -> Notification:
    notif = Notification.query.filter_by(id=notification_id, user_id=user.id).first()
    if not notif:
        raise AppError(404, "NOT_FOUND", "Notification not found.")
    notif.is_read = True
    db.session.commit()
    return notif


def mark_all_read(user) -> None:
    Notification.query.filter_by(user_id=user.id, is_read=False).update({"is_read": True})
    db.session.commit()
