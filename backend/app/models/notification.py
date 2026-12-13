from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Index, String, func, text

from app.extensions import PKType, db
from app.models.enums import NotificationType


def utcnow():
    return datetime.now(timezone.utc)


class Notification(db.Model):
    __tablename__ = "notifications"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    user_id = db.Column(db.BigInteger, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type = db.Column(
        Enum(NotificationType, name="notification_type", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
    )
    title = db.Column(String(100), nullable=False)
    message = db.Column(String(300), nullable=False)
    related_type = db.Column(String(30), nullable=True)
    related_id = db.Column(db.BigInteger, nullable=True)
    is_read = db.Column(Boolean, nullable=False, default=False, server_default=text("false"))
    created_at = db.Column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())

    user = db.relationship("User")

    __table_args__ = (
        Index("ix_notifications_user_read_created", "user_id", "is_read", text("created_at DESC")),
    )
