from datetime import datetime, timezone
from sqlalchemy import func, or_

from app.extensions import db
from app.models import (
    ActivityLog,
    Booking,
    BookingStatus,
    Business,
    BusinessStatus,
    Category,
    NotificationType,
    ReportStatus,
    Review,
    ReviewReport,
    ReviewStatus,
    User,
    UserRole,
)
from app.services.activity_log_service import log_activity
from app.services.notification_service import create_notification
from app.services.review_service import recompute_business_rating
from app.utils.errors import AppError
from app.utils.validation import clean_text, escape_ilike


def get_dashboard_stats() -> dict:
    pending_b = Business.query.filter_by(status=BusinessStatus.PENDING.value).count()
    approved_b = Business.query.filter_by(status=BusinessStatus.APPROVED.value).count()
    suspended_b = Business.query.filter_by(status=BusinessStatus.SUSPENDED.value).count()

    user_counts = {r.value: 0 for r in UserRole}
    for role_val, cnt in db.session.query(User.role, func.count(User.id)).group_by(User.role).all():
        key = role_val.value if hasattr(role_val, "value") else role_val
        user_counts[key] = cnt

    booking_counts = {s.value: 0 for s in BookingStatus}
    for st_val, cnt in db.session.query(Booking.status, func.count(Booking.id)).group_by(Booking.status).all():
        key = st_val.value if hasattr(st_val, "value") else st_val
        booking_counts[key] = cnt

    open_reports = ReviewReport.query.filter_by(status=ReportStatus.OPEN.value).count()

    return {
        "pending_businesses": pending_b,
        "approved_businesses": approved_b,
        "suspended_businesses": suspended_b,
        "users": user_counts,
        "bookings": booking_counts,
        "open_reports": open_reports,
    }


def list_businesses(status: str | None = None, q: str | None = None):
    query = Business.query
    if status:
        if status not in [s.value for s in BusinessStatus]:
            raise AppError(422, "VALIDATION_ERROR", "Invalid business status.", {"status": "Invalid status."})
        query = query.filter(Business.status == status)

    if q and q.strip():
        pattern = f"%{escape_ilike(q.strip()[:80])}%"
        query = query.join(User, Business.owner_id == User.id).filter(
            or_(Business.name.ilike(pattern, escape="\\"), User.full_name.ilike(pattern, escape="\\"))
        )

    # INC-012: status=pending ordered by submitted_at ASC; others DESC
    if status == BusinessStatus.PENDING.value:
        query = query.order_by(Business.submitted_at.asc(), Business.id.asc())
    else:
        query = query.order_by(Business.submitted_at.desc(), Business.id.desc())
    return query


def get_business_detail(business_id: int) -> Business:
    biz = db.session.get(Business, business_id)
    if not biz:
        raise AppError(404, "NOT_FOUND", "Business not found.")
    return biz


def _require_reason(data: dict) -> str:
    try:
        reason = clean_text(data.get("reason")) if isinstance(data.get("reason"), str) else ""
    except ValueError as e:
        raise AppError(422, "VALIDATION_ERROR", "Invalid reason.", {"reason": str(e)})
    if not reason or len(reason) < 5 or len(reason) > 300:
        raise AppError(
            422, "VALIDATION_ERROR", "Reason must be 5–300 characters.", {"reason": "Reason must be 5–300 characters."}
        )
    return reason


def approve_business(admin_id: int, business_id: int) -> Business:
    biz = Business.query.filter_by(id=business_id).with_for_update().first()
    if not biz:
        raise AppError(404, "NOT_FOUND", "Business not found.")
    cur = biz.status.value if hasattr(biz.status, "value") else biz.status
    if cur != BusinessStatus.PENDING.value:
        raise AppError(409, "INVALID_STATE", "Only pending businesses can be approved.")

    biz.status = BusinessStatus.APPROVED.value
    biz.status_reason = None
    biz.reviewed_by = admin_id
    biz.reviewed_at = datetime.now(timezone.utc)

    create_notification(
        user_id=biz.owner_id,
        notif_type=NotificationType.BUSINESS_APPROVED,
        title="Business approved",
        message=f"{biz.name} is now live on the marketplace.",
        related_type="business",
        related_id=biz.id,
    )
    log_activity(admin_id, "business.approved", "business", biz.id)
    db.session.commit()
    return biz


def reject_business(admin_id: int, business_id: int, data: dict) -> Business:
    reason = _require_reason(data)
    biz = Business.query.filter_by(id=business_id).with_for_update().first()
    if not biz:
        raise AppError(404, "NOT_FOUND", "Business not found.")
    cur = biz.status.value if hasattr(biz.status, "value") else biz.status
    if cur != BusinessStatus.PENDING.value:
        raise AppError(409, "INVALID_STATE", "Only pending businesses can be rejected.")

    biz.status = BusinessStatus.REJECTED.value
    biz.status_reason = reason
    biz.reviewed_by = admin_id
    biz.reviewed_at = datetime.now(timezone.utc)

    create_notification(
        user_id=biz.owner_id,
        notif_type=NotificationType.BUSINESS_REJECTED,
        title="Business rejected",
        message=f"{biz.name} was rejected: {reason}",
        related_type="business",
        related_id=biz.id,
    )
    log_activity(admin_id, "business.rejected", "business", biz.id, {"reason": reason})
    db.session.commit()
    return biz


def suspend_business(admin_id: int, business_id: int, data: dict) -> Business:
    reason = _require_reason(data)
    biz = Business.query.filter_by(id=business_id).with_for_update().first()
    if not biz:
        raise AppError(404, "NOT_FOUND", "Business not found.")
    cur = biz.status.value if hasattr(biz.status, "value") else biz.status
    if cur != BusinessStatus.APPROVED.value:
        raise AppError(409, "INVALID_STATE", "Only approved businesses can be suspended.")

    biz.status = BusinessStatus.SUSPENDED.value
    biz.status_reason = reason
    biz.reviewed_by = admin_id
    biz.reviewed_at = datetime.now(timezone.utc)

    create_notification(
        user_id=biz.owner_id,
        notif_type=NotificationType.BUSINESS_SUSPENDED,
        title="Business suspended",
        message=f"{biz.name} was suspended: {reason}",
        related_type="business",
        related_id=biz.id,
    )
    log_activity(admin_id, "business.suspended", "business", biz.id, {"reason": reason})
    db.session.commit()
    return biz


def reinstate_business(admin_id: int, business_id: int) -> Business:
    biz = Business.query.filter_by(id=business_id).with_for_update().first()
    if not biz:
        raise AppError(404, "NOT_FOUND", "Business not found.")
    cur = biz.status.value if hasattr(biz.status, "value") else biz.status
    if cur != BusinessStatus.SUSPENDED.value:
        raise AppError(409, "INVALID_STATE", "Only suspended businesses can be reinstated.")

    biz.status = BusinessStatus.APPROVED.value
    biz.status_reason = None
    biz.reviewed_by = admin_id
    biz.reviewed_at = datetime.now(timezone.utc)

    create_notification(
        user_id=biz.owner_id,
        notif_type=NotificationType.BUSINESS_REINSTATED,
        title="Business reinstated",
        message=f"{biz.name} has been reinstated on the marketplace.",
        related_type="business",
        related_id=biz.id,
    )
    log_activity(admin_id, "business.reinstated", "business", biz.id)
    db.session.commit()
    return biz


def list_users(role: str | None = None, is_active: str | None = None, q: str | None = None):
    query = User.query
    if role:
        if role not in [r.value for r in UserRole]:
            raise AppError(422, "VALIDATION_ERROR", "Invalid role.", {"role": "Invalid role."})
        query = query.filter(User.role == role)
    if is_active in ("true", "false"):
        query = query.filter(User.is_active.is_(is_active == "true"))
    if q and q.strip():
        pattern = f"%{escape_ilike(q.strip()[:80])}%"
        query = query.filter(
            or_(User.full_name.ilike(pattern, escape="\\"), User.email.ilike(pattern, escape="\\"))
        )
    return query.order_by(User.created_at.desc(), User.id.desc())


def set_user_active(admin_id: int, target_user_id: int, is_active: bool) -> User:
    if target_user_id == admin_id and not is_active:
        raise AppError(
            422,
            "VALIDATION_ERROR",
            "You cannot deactivate your own account.",
            {"is_active": "Cannot deactivate self."},
        )
    user = db.session.get(User, target_user_id)
    if not user:
        raise AppError(404, "NOT_FOUND", "User not found.")

    user.is_active = bool(is_active)
    action = "user.reactivated" if user.is_active else "user.deactivated"
    log_activity(admin_id, action, "user", user.id)
    db.session.commit()
    return user


def list_all_categories_with_counts():
    rows = (
        db.session.query(Category, func.count(Business.id))
        .outerjoin(Business, Category.id == Business.category_id)
        .group_by(Category.id)
        .order_by(Category.sort_order.asc(), Category.id.asc())
        .all()
    )
    return rows


def create_category(admin_id: int, data: dict) -> Category:
    fields = {}
    try:
        name = clean_text(data.get("name")) if isinstance(data.get("name"), str) else ""
    except ValueError as e:
        fields["name"] = str(e)
        name = ""
    if not name or len(name) < 2 or len(name) > 40:
        fields.setdefault("name", "Category name must be 2–40 characters.")
    elif Category.query.filter(func.lower(Category.name) == name.lower()).first():
        fields["name"] = "Category name already exists."

    sort_order = data.get("sort_order", 0)
    if not isinstance(sort_order, int):
        fields["sort_order"] = "Sort order must be an integer."

    if fields:
        raise AppError(422, "VALIDATION_ERROR", "Please correct the highlighted fields.", fields)

    cat = Category(name=name, sort_order=sort_order, is_active=True)
    db.session.add(cat)
    db.session.flush()
    log_activity(admin_id, "category.created", "category", cat.id, {"name": name})
    db.session.commit()
    return cat


def update_category(admin_id: int, cat_id: int, data: dict) -> Category:
    cat = db.session.get(Category, cat_id)
    if not cat:
        raise AppError(404, "NOT_FOUND", "Category not found.")

    fields = {}
    actions = []
    if "name" in data:
        try:
            name = clean_text(data.get("name")) if isinstance(data.get("name"), str) else ""
        except ValueError as e:
            fields["name"] = str(e)
            name = ""
        if not name or len(name) < 2 or len(name) > 40:
            fields.setdefault("name", "Category name must be 2–40 characters.")
        elif Category.query.filter(func.lower(Category.name) == name.lower(), Category.id != cat.id).first():
            fields["name"] = "Category name already exists."
        else:
            cat.name = name
            actions.append("category.updated")

    if "sort_order" in data:
        if not isinstance(data["sort_order"], int):
            fields["sort_order"] = "Sort order must be an integer."
        else:
            cat.sort_order = data["sort_order"]
            actions.append("category.updated")

    if "is_active" in data:
        new_active = bool(data["is_active"])
        if new_active != cat.is_active:
            cat.is_active = new_active
            actions.append("category.reactivated" if new_active else "category.deactivated")

    if fields:
        raise AppError(422, "VALIDATION_ERROR", "Please correct the highlighted fields.", fields)

    for act in dict.fromkeys(actions):
        log_activity(admin_id, act, "category", cat.id)
    db.session.commit()
    return cat


def delete_category(admin_id: int, cat_id: int) -> None:
    cat = db.session.get(Category, cat_id)
    if not cat:
        raise AppError(404, "NOT_FOUND", "Category not found.")
    if Business.query.filter_by(category_id=cat.id).first():
        raise AppError(409, "CATEGORY_IN_USE", "Cannot delete a category that has businesses. Deactivate it instead.")
    db.session.delete(cat)
    db.session.commit()


def list_review_reports(status: str = "open"):
    if status not in [s.value for s in ReportStatus]:
        raise AppError(422, "VALIDATION_ERROR", "Invalid report status.", {"status": "Invalid status."})
    return ReviewReport.query.filter_by(status=status).order_by(ReviewReport.created_at.asc(), ReviewReport.id.asc())


def dismiss_report(admin_id: int, report_id: int) -> ReviewReport:
    rep = ReviewReport.query.filter_by(id=report_id).with_for_update().first()
    if not rep:
        raise AppError(404, "NOT_FOUND", "Report not found.")
    cur = rep.status.value if hasattr(rep.status, "value") else rep.status
    if cur != ReportStatus.OPEN.value:
        raise AppError(409, "INVALID_STATE", "Only open reports can be dismissed.")

    rep.status = ReportStatus.DISMISSED.value
    rep.resolved_by = admin_id
    rep.resolved_at = datetime.now(timezone.utc)
    log_activity(admin_id, "report.dismissed", "report", rep.id)
    db.session.commit()
    return rep


def uphold_report(admin_id: int, report_id: int) -> ReviewReport:
    rep = ReviewReport.query.filter_by(id=report_id).with_for_update().first()
    if not rep:
        raise AppError(404, "NOT_FOUND", "Report not found.")
    cur = rep.status.value if hasattr(rep.status, "value") else rep.status
    if cur != ReportStatus.OPEN.value:
        raise AppError(409, "INVALID_STATE", "Only open reports can be upheld.")

    rep.status = ReportStatus.UPHELD.value
    rep.resolved_by = admin_id
    rep.resolved_at = datetime.now(timezone.utc)

    rev = Review.query.filter_by(id=rep.review_id).with_for_update().first()
    if rev:
        rev.status = ReviewStatus.HIDDEN.value
        recompute_business_rating(rev.business_id)
        log_activity(admin_id, "review.hidden", "review", rev.id)

    log_activity(admin_id, "report.upheld", "report", rep.id)
    db.session.commit()
    return rep


def hide_review(admin_id: int, review_id: int) -> Review:
    rev = Review.query.filter_by(id=review_id).with_for_update().first()
    if not rev:
        raise AppError(404, "NOT_FOUND", "Review not found.")
    cur = rev.status.value if hasattr(rev.status, "value") else rev.status
    if cur == ReviewStatus.HIDDEN.value:
        raise AppError(409, "INVALID_STATE", "Review is already hidden.")

    rev.status = ReviewStatus.HIDDEN.value
    recompute_business_rating(rev.business_id)
    log_activity(admin_id, "review.hidden", "review", rev.id)
    db.session.commit()
    return rev


def restore_review(admin_id: int, review_id: int) -> Review:
    rev = Review.query.filter_by(id=review_id).with_for_update().first()
    if not rev:
        raise AppError(404, "NOT_FOUND", "Review not found.")
    cur = rev.status.value if hasattr(rev.status, "value") else rev.status
    if cur != ReviewStatus.HIDDEN.value:
        raise AppError(409, "INVALID_STATE", "Review is not hidden.")

    rev.status = ReviewStatus.VISIBLE.value
    recompute_business_rating(rev.business_id)
    log_activity(admin_id, "review.restored", "review", rev.id)
    db.session.commit()
    return rev


def list_activity_logs(action: str | None = None, entity_type: str | None = None):
    q = ActivityLog.query
    if action:
        q = q.filter_by(action=action)
    if entity_type:
        q = q.filter_by(entity_type=entity_type)
    return q.order_by(ActivityLog.created_at.desc(), ActivityLog.id.desc())
