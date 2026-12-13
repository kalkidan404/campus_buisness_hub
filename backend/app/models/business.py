from datetime import datetime, timezone
from sqlalchemy import CheckConstraint, DateTime, Enum, ForeignKey, Index, Integer, Numeric, String, Text, func, text

from app.extensions import PKType, db
from app.models.enums import BusinessStatus


def utcnow():
    return datetime.now(timezone.utc)


class Business(db.Model):
    __tablename__ = "businesses"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    owner_id = db.Column(db.BigInteger, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False, unique=True)
    category_id = db.Column(db.BigInteger, ForeignKey("categories.id", ondelete="RESTRICT"), nullable=False)
    name = db.Column(String(80), nullable=False)
    description = db.Column(Text, nullable=False)
    location_description = db.Column(String(200), nullable=False)
    opening_hours = db.Column(String(200), nullable=True)
    contact_phone = db.Column(String(20), nullable=True)
    contact_telegram = db.Column(String(32), nullable=True)
    logo_path = db.Column(String(255), nullable=True)
    cover_path = db.Column(String(255), nullable=True)
    status = db.Column(
        Enum(BusinessStatus, name="business_status", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
        default=BusinessStatus.PENDING.value,
        server_default=text("'pending'"),
    )
    status_reason = db.Column(String(300), nullable=True)
    reviewed_by = db.Column(db.BigInteger, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    reviewed_at = db.Column(DateTime(timezone=True), nullable=True)
    submitted_at = db.Column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())
    rating_avg = db.Column(Numeric(2, 1), nullable=True)
    rating_count = db.Column(Integer, nullable=False, default=0, server_default=text("0"))
    created_at = db.Column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())
    updated_at = db.Column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow, server_default=func.now()
    )

    owner = db.relationship("User", back_populates="business", foreign_keys=[owner_id])
    reviewer = db.relationship("User", foreign_keys=[reviewed_by])
    category = db.relationship("Category", back_populates="businesses")
    images = db.relationship(
        "BusinessImage", back_populates="business", cascade="all, delete-orphan", order_by="BusinessImage.sort_order"
    )
    announcements = db.relationship(
        "Announcement",
        back_populates="business",
        cascade="all, delete-orphan",
        order_by="Announcement.created_at.desc()",
    )
    listings = db.relationship("Listing", back_populates="business", cascade="all, delete-orphan")
    reviews = db.relationship("Review", back_populates="business")

    __table_args__ = (
        CheckConstraint(
            "contact_phone IS NOT NULL OR contact_telegram IS NOT NULL",
            name="ck_businesses_contact_required",
        ),
        Index("ix_businesses_status_category", "status", "category_id"),
    )


class BusinessImage(db.Model):
    __tablename__ = "business_images"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    business_id = db.Column(db.BigInteger, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False)
    file_path = db.Column(String(255), nullable=False)
    sort_order = db.Column(Integer, nullable=False, default=0, server_default=text("0"))
    alt_text = db.Column(String(120), nullable=True)

    business = db.relationship("Business", back_populates="images")


class Announcement(db.Model):
    __tablename__ = "announcements"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    business_id = db.Column(db.BigInteger, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False)
    title = db.Column(String(100), nullable=False)
    body = db.Column(Text, nullable=False)
    created_at = db.Column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())

    business = db.relationship("Business", back_populates="announcements")
