from flask import Blueprint, jsonify, request
from flask_login import current_user

from app.models import UserRole
from app.schemas.serializers import (
    serialize_announcement,
    serialize_booking,
    serialize_business_owner_view,
    serialize_image,
    serialize_listing,
)
from app.services import booking_service, business_service, listing_service
from app.utils.decorators import roles_required
from app.utils.errors import AppError
from app.utils.images import image_urls
from app.utils.pagination import paginate_query, parse_pagination

bp = Blueprint("owner", __name__, url_prefix="/api/v1/owner")


def _json_body() -> dict:
    data = request.get_json(silent=True)
    if data is None or not isinstance(data, dict):
        raise AppError(400, "BAD_REQUEST", "Invalid JSON request body.")
    return data


@bp.post("/business")
@roles_required(UserRole.OWNER.value)
def create_business():
    biz = business_service.create_business(
        current_user.id,
        request.form.to_dict(),
        logo_file=request.files.get("logo"),
        cover_file=request.files.get("cover"),
    )
    return jsonify(serialize_business_owner_view(biz)), 201


@bp.get("/business")
@roles_required(UserRole.OWNER.value)
def get_business():
    biz = business_service.get_owner_business(current_user.id)
    return jsonify(serialize_business_owner_view(biz)), 200


@bp.patch("/business")
@roles_required(UserRole.OWNER.value)
def update_business():
    biz = business_service.update_business(current_user.id, _json_body())
    return jsonify(serialize_business_owner_view(biz)), 200


@bp.post("/business/resubmit")
@roles_required(UserRole.OWNER.value)
def resubmit_business():
    biz = business_service.resubmit_business(current_user.id)
    return jsonify(serialize_business_owner_view(biz)), 200


@bp.put("/business/logo")
@roles_required(UserRole.OWNER.value)
def update_logo():
    biz = business_service.update_logo(current_user.id, request.files.get("file"))
    urls = image_urls(biz.logo_path)
    return jsonify({"logo_url": urls["thumb"] if urls else None}), 200


@bp.put("/business/cover")
@roles_required(UserRole.OWNER.value)
def update_cover():
    biz = business_service.update_cover(current_user.id, request.files.get("file"))
    urls = image_urls(biz.cover_path)
    return jsonify({"cover_url": urls["full"] if urls else None}), 200


@bp.post("/business/images")
@roles_required(UserRole.OWNER.value)
def add_business_image():
    img = business_service.add_gallery_image(
        current_user.id,
        request.files.get("file"),
        alt_text=request.form.get("alt_text"),
    )
    return jsonify(serialize_image(img)), 201


@bp.delete("/business/images/<int:image_id>")
@roles_required(UserRole.OWNER.value)
def delete_business_image(image_id: int):
    business_service.delete_gallery_image(current_user.id, image_id)
    return "", 204


@bp.put("/business/images/order")
@roles_required(UserRole.OWNER.value)
def reorder_business_images():
    data = _json_body()
    imgs = business_service.reorder_gallery_images(current_user.id, data.get("image_ids"))
    return jsonify([serialize_image(i) for i in imgs]), 200


@bp.get("/announcements")
@roles_required(UserRole.OWNER.value)
def list_announcements():
    page, per_page = parse_pagination()
    query = business_service.list_owner_announcements(current_user.id)
    return jsonify(paginate_query(query, page, per_page, serialize_announcement)), 200


@bp.post("/announcements")
@roles_required(UserRole.OWNER.value)
def create_announcement():
    ann = business_service.create_announcement(current_user.id, _json_body())
    return jsonify(serialize_announcement(ann)), 201


@bp.delete("/announcements/<int:announcement_id>")
@roles_required(UserRole.OWNER.value)
def delete_announcement(announcement_id: int):
    business_service.delete_announcement(current_user.id, announcement_id)
    return "", 204


@bp.get("/listings")
@roles_required(UserRole.OWNER.value)
def list_listings():
    include_archived = request.args.get("include_archived", "false").lower() == "true"
    listing_type = request.args.get("type")
    items = listing_service.list_owner_listings(
        current_user.id, include_archived=include_archived, listing_type=listing_type
    )
    return jsonify([serialize_listing(lst) for lst in items]), 200


@bp.post("/listings")
@roles_required(UserRole.OWNER.value)
def create_listing():
    lst = listing_service.create_listing(current_user.id, _json_body())
    return jsonify(serialize_listing(lst)), 201


@bp.patch("/listings/<int:listing_id>")
@roles_required(UserRole.OWNER.value)
def update_listing(listing_id: int):
    lst = listing_service.update_listing(current_user.id, listing_id, _json_body())
    return jsonify(serialize_listing(lst)), 200


@bp.delete("/listings/<int:listing_id>")
@roles_required(UserRole.OWNER.value)
def archive_listing(listing_id: int):
    listing_service.archive_listing(current_user.id, listing_id)
    return "", 204


@bp.patch("/listings/<int:listing_id>/availability")
@roles_required(UserRole.OWNER.value)
def update_listing_availability(listing_id: int):
    data = _json_body()
    lst = listing_service.set_listing_availability(
        current_user.id, listing_id, data.get("availability_status")
    )
    return jsonify(serialize_listing(lst)), 200


@bp.post("/listings/<int:listing_id>/images")
@roles_required(UserRole.OWNER.value)
def add_listing_image(listing_id: int):
    img = listing_service.add_listing_image(
        current_user.id,
        listing_id,
        request.files.get("file"),
        alt_text=request.form.get("alt_text"),
    )
    return jsonify(serialize_image(img)), 201


@bp.delete("/listings/<int:listing_id>/images/<int:image_id>")
@roles_required(UserRole.OWNER.value)
def delete_listing_image(listing_id: int, image_id: int):
    listing_service.delete_listing_image(current_user.id, listing_id, image_id)
    return "", 204


@bp.get("/bookings")
@roles_required(UserRole.OWNER.value)
def list_bookings():
    status = request.args.get("status")
    page, per_page = parse_pagination()
    query = booking_service.list_owner_bookings(current_user.id, status=status)
    return jsonify(paginate_query(query, page, per_page, lambda b: serialize_booking(b, owner_view=True))), 200


@bp.post("/bookings/<int:booking_id>/accept")
@roles_required(UserRole.OWNER.value)
def accept_booking(booking_id: int):
    booking = booking_service.accept_booking(current_user.id, booking_id)
    return jsonify(serialize_booking(booking, owner_view=True)), 200


@bp.post("/bookings/<int:booking_id>/decline")
@roles_required(UserRole.OWNER.value)
def decline_booking(booking_id: int):
    data = request.get_json(silent=True) or {}
    if not isinstance(data, dict):
        raise AppError(400, "BAD_REQUEST", "Invalid JSON request body.")
    booking = booking_service.decline_booking(current_user.id, booking_id, reason=data.get("reason"))
    return jsonify(serialize_booking(booking, owner_view=True)), 200
