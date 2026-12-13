from datetime import datetime, timezone
from flask_login import UserMixin
from sqlalchemy import Boolean, DateTime, Enum, Index, String, func, text

from app.extensions import PKType, db
from app.models.enums import UserRole


def utcnow():
    return datetime.now(timezone.utc)


class User(UserMixin, db.Model):
    __tablename__ = "users"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    full_name = db.Column(String(80), nullable=False)
    email = db.Column(String(254), nullable=False)
    password_hash = db.Column(String(255), nullable=False)
    phone = db.Column(String(20), nullable=True)
    telegram_handle = db.Column(String(32), nullable=True)
    role = db.Column(
        Enum(UserRole, name="user_role", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
    )
    is_active = db.Column(Boolean, nullable=False, default=True, server_default=text("true"))
    created_at = db.Column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())
    updated_at = db.Column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow, server_default=func.now()
    )
    last_login_at = db.Column(DateTime(timezone=True), nullable=True)

    business = db.relationship("Business", back_populates="owner", uselist=False, foreign_keys="Business.owner_id")

    __table_args__ = (
        Index("uq_users_email_lower", func.lower(email), unique=True),
    )

    def get_id(self):
        return str(self.id)
