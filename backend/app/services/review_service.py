from decimal import Decimal, ROUND_HALF_UP
from sqlalchemy import func

from app.extensions import db
from app.models import (
    Business,
    BusinessStatus,
    ReportReason,
    Review,
    ReviewReport,
    ReviewStatus,
)
from app.utils.errors import AppError
from app.utils.validation import clean_text


def recompute_business_rating(business_id: int) -> None:
    biz = db.session.get(Business, business_id)
    if not biz:
        return
    row = (
        db.session.query(func.count(Review.id), func.avg(Review.rating))
        .filter(Review.business_id == business_id, Review.status == ReviewStatus.VISIBLE.value)
        .first()
    )
    cnt = int(row[0] or 0)
    avg = row[1]
    biz.rating_count = cnt
    if cnt == 0 or avg is None:
        biz.rating_avg = None
    else:
        biz.rating_avg = Decimal(str(avg)).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


def _validate_review_fields(data: dict, require_rating: bool = True) -> dict:
    fields = {}
    out = {}

    if require_rating or "rating" in data:
        raw_r = data.get("rating")
        if isinstance(raw_r, bool) or not isinstance(raw_r, int) or raw_r < 1 or raw_r > 5:
            fields["rating"] = "Rating must be an integer between 1 and 5."
        else:
            out["rating"] = raw_r

    if "comment" in data:
        raw_c = data.get("comment")
        if raw_c in (None, ""):
            out["comment"] = None
        else:
            try:
                comment = clean_text(str(raw_c))
            except ValueError as e:
                fields["comment"] = str(e)
                comment = ""
            if len(comment) > 1000:
                fields["comment"] = "Comment must be at most 1000 characters."
            else:
                out["comment"] = comment

    if fields:
        raise AppError(422, "VALIDATION_ERROR", "Please correct the highlighted fields.", fields)
    return out


def create_review(student_id: int, business_id: int, data: dict) -> Review:
    biz = db.session.get(Business, business_id)
    if not biz:
        raise AppError(404, "NOT_FOUND", "Business not found.")
    bstatus = biz.status.value if hasattr(biz.status, "value") else biz.status
    if bstatus != BusinessStatus.APPROVED.value:
        raise AppError(404, "NOT_FOUND", "Business not found.")

    if Review.query.filter_by(business_id=biz.id, student_id=student_id).first():
        raise AppError(409, "ALREADY_REVIEWED", "You have already reviewed this business.")

    validated = _validate_review_fields(data, require_rating=True)
    review = Review(
        business_id=biz.id,
        student_id=student_id,
        rating=validated["rating"],
        comment=validated.get("comment"),
        status=ReviewStatus.VISIBLE.value,
    )
    db.session.add(review)
    db.session.flush()
    recompute_business_rating(biz.id)
    db.session.commit()
    return review


def update_review(student_id: int, review_id: int, data: dict) -> Review:
    # INC-015: hidden review cannot be edited -> 404
    review = Review.query.filter_by(
        id=review_id, student_id=student_id, status=ReviewStatus.VISIBLE.value
    ).first()
    if not review:
        raise AppError(404, "NOT_FOUND", "Review not found.")

    validated = _validate_review_fields(data, require_rating=False)
    for k, v in validated.items():
        setattr(review, k, v)
    db.session.flush()
    recompute_business_rating(review.business_id)
    db.session.commit()
    return review


def report_review(reporter_id: int, review_id: int, data: dict) -> ReviewReport:
    review = Review.query.filter_by(id=review_id, status=ReviewStatus.VISIBLE.value).first()
    if not review:
        raise AppError(404, "NOT_FOUND", "Review not found.")

    if review.student_id == reporter_id:
        raise AppError(403, "CANNOT_REPORT_OWN", "You cannot report your own review.")

    if ReviewReport.query.filter_by(review_id=review.id, reporter_id=reporter_id).first():
        raise AppError(409, "ALREADY_REPORTED", "You have already reported this review.")

    fields = {}
    reason = data.get("reason")
    if reason not in [r.value for r in ReportReason]:
        fields["reason"] = "Invalid report reason."

    details = None
    raw_details = data.get("details")
    if raw_details not in (None, ""):
        try:
            details = clean_text(str(raw_details))
        except ValueError as e:
            fields["details"] = str(e)
        if details and len(details) > 300:
            fields["details"] = "Details must be at most 300 characters."

    if reason == ReportReason.OTHER.value and not details:
        fields["details"] = "Details are required when reason is 'other'."

    if fields:
        raise AppError(422, "VALIDATION_ERROR", "Please correct the highlighted fields.", fields)

    rep = ReviewReport(
        review_id=review.id,
        reporter_id=reporter_id,
        reason=reason,
        details=details,
    )
    db.session.add(rep)
    db.session.commit()
    return rep
