from sqlalchemy import exists, func, or_
from sqlalchemy.orm import selectinload
from app.extensions import db
from app.models import (
    Announcement,
    Business,
    BusinessStatus,
    Category,
    Listing,
    ListingType,
    Review,
    ReviewStatus,
    UserRole,
)
from app.utils.errors import AppError
from app.utils.validation import escape_ilike


def list_active_categories():
    return Category.query.filter_by(is_active=True).order_by(Category.sort_order.asc(), Category.id.asc()).all()


def search_businesses(q: str | None = None, category_id: str | None = None, sort: str = "newest"):
    query = Business.query.options(
        selectinload(Business.listings).selectinload(Listing.images)
    ).filter(Business.status == BusinessStatus.APPROVED.value)

    if category_id is not None and category_id != "":
        try:
            cid = int(category_id)
        except (TypeError, ValueError):
            raise AppError(422, "VALIDATION_ERROR", "Invalid category_id.", {"category_id": "Must be an integer."})
        query = query.filter(Business.category_id == cid)

    if q is not None and q.strip() != "":
        term = q.strip()
        if len(term) > 80:
            raise AppError(422, "VALIDATION_ERROR", "Search query too long.", {"q": "Max 80 characters."})
        pattern = f"%{escape_ilike(term)}%"
        listing_match = exists().where(
            Listing.business_id == Business.id,
            Listing.is_archived.is_(False),
            Listing.name.ilike(pattern, escape="\\"),
        )
        query = query.filter(
            or_(
                Business.name.ilike(pattern, escape="\\"),
                Business.description.ilike(pattern, escape="\\"),
                listing_match,
            )
        )

    if sort not in ("newest", "rating", "name"):
        raise AppError(422, "VALIDATION_ERROR", "Invalid sort parameter.", {"sort": "Must be newest, rating, or name."})

    if sort == "rating":
        query = query.order_by(
            Business.rating_avg.desc().nullslast(),
            Business.rating_count.desc(),
            Business.id.desc(),
        )
    elif sort == "name":
        query = query.order_by(func.lower(Business.name).asc(), Business.id.asc())
    else:
        # INC-011: sort=newest orders by reviewed_at DESC, id DESC
        query = query.order_by(Business.reviewed_at.desc().nullslast(), Business.id.desc())

    return query


def get_visible_business(business_id: int, current_user=None) -> tuple[Business, bool]:
    biz = db.session.get(Business, business_id)
    if not biz:
        raise AppError(404, "NOT_FOUND", "Business not found.")

    status_val = biz.status.value if hasattr(biz.status, "value") else biz.status
    is_privileged = False
    if current_user and getattr(current_user, "is_authenticated", False):
        role_val = current_user.role.value if hasattr(current_user.role, "value") else current_user.role
        if role_val == UserRole.ADMIN.value or biz.owner_id == current_user.id:
            is_privileged = True

    if status_val != BusinessStatus.APPROVED.value and not is_privileged:
        raise AppError(404, "NOT_FOUND", "Business not found.")

    return biz, is_privileged


def get_business_listings(business_id: int, listing_type: str | None = None, current_user=None):
    biz, _ = get_visible_business(business_id, current_user)
    q = Listing.query.filter_by(business_id=biz.id, is_archived=False)
    if listing_type:
        if listing_type not in (ListingType.PRODUCT.value, ListingType.SERVICE.value):
            raise AppError(422, "VALIDATION_ERROR", "Invalid listing type.", {"type": "Must be product or service."})
        q = q.filter_by(listing_type=listing_type)
    return q.order_by(Listing.created_at.desc(), Listing.id.desc()).all()


def get_public_listing(listing_id: int) -> Listing:
    lst = Listing.query.filter_by(id=listing_id, is_archived=False).first()
    if not lst or not lst.business:
        raise AppError(404, "NOT_FOUND", "Listing not found.")
    status_val = lst.business.status.value if hasattr(lst.business.status, "value") else lst.business.status
    if status_val != BusinessStatus.APPROVED.value:
        raise AppError(404, "NOT_FOUND", "Listing not found.")
    return lst


def get_business_announcements(business_id: int, current_user=None):
    biz, _ = get_visible_business(business_id, current_user)
    return Announcement.query.filter_by(business_id=biz.id).order_by(
        Announcement.created_at.desc(), Announcement.id.desc()
    )


def get_business_reviews_info(business_id: int, current_user=None):
    biz, _ = get_visible_business(business_id, current_user)
    base_q = Review.query.filter_by(business_id=biz.id, status=ReviewStatus.VISIBLE.value)

    dist = {"1": 0, "2": 0, "3": 0, "4": 0, "5": 0}
    rows = (
        base_q.with_entities(Review.rating, func.count(Review.id))
        .group_by(Review.rating)
        .all()
    )
    for rating_val, cnt in rows:
        dist[str(rating_val)] = cnt

    my_review = None
    if current_user and getattr(current_user, "is_authenticated", False):
        role_val = current_user.role.value if hasattr(current_user.role, "value") else current_user.role
        if role_val == UserRole.STUDENT.value:
            my_review = base_q.filter_by(student_id=current_user.id).first()

    ordered_q = base_q.order_by(Review.created_at.desc(), Review.id.desc())
    return biz, ordered_q, dist, my_review
