from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text,
    func,
    text,
)

from app.extensions import PKType, db
from app.models.enums import AvailabilityStatus, ListingType


def utcnow():
    return datetime.now(timezone.utc)


class Listing(db.Model):
    __tablename__ = "listings"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    business_id = db.Column(db.BigInteger, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False)
    listing_type = db.Column(
        Enum(ListingType, name="listing_type", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
    )
    name = db.Column(String(80), nullable=False)
    description = db.Column(Text, nullable=True)
    price = db.Column(Numeric(10, 2), nullable=True)
    price_note = db.Column(String(40), nullable=True)
    availability_status = db.Column(
        Enum(AvailabilityStatus, name="availability_status", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
        default=AvailabilityStatus.AVAILABLE.value,
        server_default=text("'available'"),
    )
    accepts_bookings = db.Column(Boolean, nullable=False, default=False, server_default=text("false"))
    is_archived = db.Column(Boolean, nullable=False, default=False, server_default=text("false"))
    created_at = db.Column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())
    updated_at = db.Column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow, server_default=func.now()
    )

    business = db.relationship("Business", back_populates="listings")
    images = db.relationship(
        "ListingImage", back_populates="listing", cascade="all, delete-orphan", order_by="ListingImage.sort_order"
    )
    bookings = db.relationship("Booking", back_populates="listing")

    __table_args__ = (
        CheckConstraint("price IS NULL OR price >= 0", name="ck_listings_price_non_negative"),
        CheckConstraint(
            "accepts_bookings = false OR listing_type = 'service'",
            name="ck_listings_bookings_only_service",
        ),
        Index("ix_listings_business_archived", "business_id", "is_archived"),
    )


class ListingImage(db.Model):
    __tablename__ = "listing_images"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    listing_id = db.Column(db.BigInteger, ForeignKey("listings.id", ondelete="CASCADE"), nullable=False)
    file_path = db.Column(String(255), nullable=False)
    sort_order = db.Column(Integer, nullable=False, default=0, server_default=text("0"))
    alt_text = db.Column(String(120), nullable=True)

    listing = db.relationship("Listing", back_populates="images")
