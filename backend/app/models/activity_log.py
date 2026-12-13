from datetime import datetime, timezone
from sqlalchemy import JSON, DateTime, ForeignKey, Index, String, func, text
from sqlalchemy.dialects.postgresql import JSONB

from app.extensions import PKType, db


def utcnow():
    return datetime.now(timezone.utc)


class ActivityLog(db.Model):
    __tablename__ = "activity_logs"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    actor_id = db.Column(db.BigInteger, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    action = db.Column(String(50), nullable=False)
    entity_type = db.Column(String(30), nullable=False)
    entity_id = db.Column(db.BigInteger, nullable=True)
    details = db.Column(JSON().with_variant(JSONB(), "postgresql"), nullable=True)
    created_at = db.Column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())

    actor = db.relationship("User")

    __table_args__ = (
        Index("ix_activity_logs_created", text("created_at DESC")),
    )
