from datetime import datetime, timezone
from sqlalchemy import Date, DateTime, Enum, ForeignKey, Index, String, func, text

from app.extensions import PKType, db
from app.models.enums import BookingStatus


def utcnow():
    return datetime.now(timezone.utc)


class Booking(db.Model):
    __tablename__ = "bookings"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    listing_id = db.Column(db.BigInteger, ForeignKey("listings.id", ondelete="RESTRICT"), nullable=False)
    business_id = db.Column(db.BigInteger, ForeignKey("businesses.id", ondelete="RESTRICT"), nullable=False)
    student_id = db.Column(db.BigInteger, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    preferred_date = db.Column(Date, nullable=False)
    details = db.Column(String(500), nullable=True)
    status = db.Column(
        Enum(BookingStatus, name="booking_status", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
        default=BookingStatus.PENDING.value,
        server_default=text("'pending'"),
    )
    decline_reason = db.Column(String(300), nullable=True)
    responded_at = db.Column(DateTime(timezone=True), nullable=True)
    cancelled_at = db.Column(DateTime(timezone=True), nullable=True)
    created_at = db.Column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())
    updated_at = db.Column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow, server_default=func.now()
    )

    listing = db.relationship("Listing", back_populates="bookings")
    business = db.relationship("Business")
    student = db.relationship("User")

    __table_args__ = (
        Index(
            "uq_bookings_pending_unique",
            "student_id",
            "listing_id",
            "preferred_date",
            unique=True,
            postgresql_where=text("status = 'pending'"),
            sqlite_where=text("status = 'pending'"),
        ),
        Index("ix_bookings_business_status_created", "business_id", "status", text("created_at DESC")),
        Index("ix_bookings_student_created", "student_id", text("created_at DESC")),
    )
