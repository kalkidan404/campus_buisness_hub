from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Index, Integer, String, func, text

from app.extensions import PKType, db


def utcnow():
    return datetime.now(timezone.utc)


class Category(db.Model):
    __tablename__ = "categories"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    name = db.Column(String(40), nullable=False)
    sort_order = db.Column(Integer, nullable=False, default=0, server_default=text("0"))
    is_active = db.Column(Boolean, nullable=False, default=True, server_default=text("true"))
    created_at = db.Column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())

    businesses = db.relationship("Business", back_populates="category")

    __table_args__ = (
        Index("uq_categories_name_lower", func.lower(name), unique=True),
    )
