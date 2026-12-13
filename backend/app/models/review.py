from datetime import datetime, timezone
from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    SmallInteger,
    String,
    UniqueConstraint,
    func,
    text,
)

from app.extensions import PKType, db
from app.models.enums import ReportReason, ReportStatus, ReviewStatus


def utcnow():
    return datetime.now(timezone.utc)


class Review(db.Model):
    __tablename__ = "reviews"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    business_id = db.Column(db.BigInteger, ForeignKey("businesses.id", ondelete="RESTRICT"), nullable=False)
    student_id = db.Column(db.BigInteger, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    rating = db.Column(SmallInteger, nullable=False)
    comment = db.Column(String(1000), nullable=True)
    status = db.Column(
        Enum(ReviewStatus, name="review_status", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
        default=ReviewStatus.VISIBLE.value,
        server_default=text("'visible'"),
    )
    created_at = db.Column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())
    updated_at = db.Column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow, server_default=func.now()
    )

    business = db.relationship("Business", back_populates="reviews")
    student = db.relationship("User")
    reports = db.relationship("ReviewReport", back_populates="review", cascade="all, delete-orphan")

    __table_args__ = (
        CheckConstraint("rating BETWEEN 1 AND 5", name="ck_reviews_rating_range"),
        UniqueConstraint("business_id", "student_id", name="uq_reviews_business_student"),
        Index("ix_reviews_business_status_created", "business_id", "status", text("created_at DESC")),
    )


class ReviewReport(db.Model):
    __tablename__ = "review_reports"

    id = db.Column(PKType, primary_key=True, autoincrement=True)
    review_id = db.Column(db.BigInteger, ForeignKey("reviews.id", ondelete="CASCADE"), nullable=False)
    reporter_id = db.Column(db.BigInteger, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False)
    reason = db.Column(
        Enum(ReportReason, name="report_reason", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
    )
    details = db.Column(String(300), nullable=True)
    status = db.Column(
        Enum(ReportStatus, name="report_status", values_callable=lambda e: [m.value for m in e]),
        nullable=False,
        default=ReportStatus.OPEN.value,
        server_default=text("'open'"),
    )
    resolved_by = db.Column(db.BigInteger, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    resolved_at = db.Column(DateTime(timezone=True), nullable=True)
    created_at = db.Column(DateTime(timezone=True), nullable=False, default=utcnow, server_default=func.now())

    review = db.relationship("Review", back_populates="reports")
    reporter = db.relationship("User", foreign_keys=[reporter_id])
    resolver = db.relationship("User", foreign_keys=[resolved_by])

    __table_args__ = (
        UniqueConstraint("review_id", "reporter_id", name="uq_review_reports_review_reporter"),
        Index("ix_review_reports_status_created", "status", "created_at"),
    )
