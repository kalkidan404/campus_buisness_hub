from flask import Blueprint, jsonify, request
from flask_login import current_user
from sqlalchemy import text

from app.extensions import db
from app.schemas.serializers import (
    serialize_announcement,
    serialize_business_detail,
    serialize_business_owner_view,
    serialize_business_summary,
    serialize_category,
    serialize_listing,
    serialize_review,
)
from app.services import discovery_service
from app.utils.pagination import paginate_query, parse_pagination

bp = Blueprint("discovery", __name__, url_prefix="/api/v1")


@bp.get("/health")
def health():
    try:
        db.session.execute(text("SELECT 1"))
        return jsonify({"status": "ok"}), 200
    except Exception:
        return jsonify({"status": "error"}), 503


@bp.get("/categories")
def list_categories():
    cats = discovery_service.list_active_categories()
    return jsonify([serialize_category(c) for c in cats]), 200


@bp.get("/businesses")
def list_businesses():
    q = request.args.get("q")
    category_id = request.args.get("category_id")
    sort = request.args.get("sort", "newest")
    page, per_page = parse_pagination()
    query = discovery_service.search_businesses(q=q, category_id=category_id, sort=sort)
    return jsonify(paginate_query(query, page, per_page, serialize_business_summary)), 200


@bp.get("/businesses/<int:business_id>")
def get_business(business_id: int):
    biz, is_privileged = discovery_service.get_visible_business(business_id, current_user)
    if is_privileged:
        return jsonify(serialize_business_owner_view(biz)), 200
    return jsonify(serialize_business_detail(biz)), 200


@bp.get("/businesses/<int:business_id>/listings")
def list_business_listings(business_id: int):
    listing_type = request.args.get("type")
    items = discovery_service.get_business_listings(business_id, listing_type=listing_type, current_user=current_user)
    return jsonify([serialize_listing(lst) for lst in items]), 200


@bp.get("/listings/<int:listing_id>")
def get_listing(listing_id: int):
    lst = discovery_service.get_public_listing(listing_id)
    return jsonify(serialize_listing(lst, include_business=True)), 200


@bp.get("/businesses/<int:business_id>/announcements")
def list_business_announcements(business_id: int):
    page, per_page = parse_pagination()
    query = discovery_service.get_business_announcements(business_id, current_user=current_user)
    return jsonify(paginate_query(query, page, per_page, serialize_announcement)), 200


@bp.get("/businesses/<int:business_id>/reviews")
def list_business_reviews(business_id: int):
    page, per_page = parse_pagination()
    biz, query, dist, my_review = discovery_service.get_business_reviews_info(
        business_id, current_user=current_user
    )
    uid = current_user.id if getattr(current_user, "is_authenticated", False) else None
    paged = paginate_query(query, page, per_page, lambda r: serialize_review(r, uid))
    paged.update(
        {
            "rating_avg": float(biz.rating_avg) if biz.rating_avg is not None else None,
            "rating_count": biz.rating_count,
            "distribution": dist,
            "my_review": serialize_review(my_review, uid) if my_review else None,
        }
    )
    return jsonify(paged), 200
