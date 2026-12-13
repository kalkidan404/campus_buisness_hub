from decimal import Decimal, InvalidOperation
from app.extensions import db
from app.models import AvailabilityStatus, BusinessStatus, Listing, ListingImage, ListingType
from app.services.business_service import get_owner_business
from app.utils.errors import AppError
from app.utils.images import delete_image_variants, process_and_save_image
from app.utils.validation import clean_text

MAX_LISTING_IMAGES = 5
MAX_PRICE = Decimal("9999999.99")


def list_owner_listings(owner_id: int, include_archived: bool = False, listing_type: str | None = None):
    biz = get_owner_business(owner_id)
    q = Listing.query.filter_by(business_id=biz.id)
    if not include_archived:
        q = q.filter_by(is_archived=False)
    if listing_type in (ListingType.PRODUCT.value, ListingType.SERVICE.value):
        q = q.filter_by(listing_type=listing_type)
    return q.order_by(Listing.created_at.desc(), Listing.id.desc()).all()


def _validate_listing_fields(data: dict, existing: Listing | None = None) -> dict:
    fields = {}
    out = {}

    if existing is None:
        ltype = data.get("listing_type")
        if ltype not in (ListingType.PRODUCT.value, ListingType.SERVICE.value):
            fields["listing_type"] = "Listing type must be 'product' or 'service'."
        else:
            out["listing_type"] = ltype
        effective_type = ltype
    else:
        effective_type = (
            existing.listing_type.value if hasattr(existing.listing_type, "value") else existing.listing_type
        )

    if existing is None or "name" in data:
        try:
            name = clean_text(data.get("name")) if isinstance(data.get("name"), str) else ""
        except ValueError as e:
            fields["name"] = str(e)
            name = ""
        if not name or len(name) < 2 or len(name) > 80:
            fields.setdefault("name", "Listing name must be 2–80 characters.")
        else:
            out["name"] = name

    if "description" in data:
        raw_desc = data.get("description")
        if raw_desc in (None, ""):
            out["description"] = None
        else:
            try:
                desc = clean_text(str(raw_desc))
            except ValueError as e:
                fields["description"] = str(e)
                desc = ""
            if len(desc) > 1000:
                fields["description"] = "Description must be at most 1000 characters."
            else:
                out["description"] = desc

    if "price" in data:
        raw_price = data.get("price")
        if raw_price in (None, ""):
            out["price"] = None
        else:
            try:
                price = Decimal(str(raw_price)).quantize(Decimal("0.01"))
                if price < 0 or price > MAX_PRICE:
                    fields["price"] = "Price must be between 0 and 9,999,999.99."
                else:
                    out["price"] = price
            except (InvalidOperation, ValueError):
                fields["price"] = "Price must be a valid number."

    if "price_note" in data:
        raw_note = data.get("price_note")
        if raw_note in (None, ""):
            out["price_note"] = None
        else:
            try:
                note = clean_text(str(raw_note))
            except ValueError as e:
                fields["price_note"] = str(e)
                note = ""
            if len(note) > 40:
                fields["price_note"] = "Price note must be at most 40 characters."
            else:
                out["price_note"] = note

    if "availability_status" in data:
        avail = data.get("availability_status")
        if avail not in (AvailabilityStatus.AVAILABLE.value, AvailabilityStatus.UNAVAILABLE.value):
            fields["availability_status"] = "Availability must be 'available' or 'unavailable'."
        else:
            out["availability_status"] = avail

    if "accepts_bookings" in data:
        ab = bool(data.get("accepts_bookings"))
        if ab and effective_type == ListingType.PRODUCT.value:
            fields["accepts_bookings"] = "Products cannot accept booking requests."
        else:
            out["accepts_bookings"] = ab

    if fields:
        raise AppError(422, "VALIDATION_ERROR", "Please correct the highlighted fields.", fields)
    return out


def create_listing(owner_id: int, data: dict) -> Listing:
    biz = get_owner_business(owner_id)
    if biz.status != BusinessStatus.APPROVED:
        raise AppError(403, "BUSINESS_NOT_APPROVED", "Your business must be approved before adding listings.")

    validated = _validate_listing_fields(data, existing=None)
    lst = Listing(
        business_id=biz.id,
        listing_type=validated["listing_type"],
        name=validated["name"],
        description=validated.get("description"),
        price=validated.get("price"),
        price_note=validated.get("price_note"),
        availability_status=validated.get("availability_status", AvailabilityStatus.AVAILABLE.value),
        accepts_bookings=validated.get("accepts_bookings", False),
    )
    db.session.add(lst)
    db.session.commit()
    return lst


def update_listing(owner_id: int, listing_id: int, data: dict) -> Listing:
    biz = get_owner_business(owner_id)
    lst = Listing.query.filter_by(id=listing_id, business_id=biz.id, is_archived=False).first()
    if not lst:
        raise AppError(404, "NOT_FOUND", "Listing not found.")

    validated = _validate_listing_fields(data, existing=lst)
    for k, v in validated.items():
        setattr(lst, k, v)
    db.session.commit()
    return lst


def archive_listing(owner_id: int, listing_id: int) -> None:
    biz = get_owner_business(owner_id)
    lst = Listing.query.filter_by(id=listing_id, business_id=biz.id, is_archived=False).first()
    if not lst:
        raise AppError(404, "NOT_FOUND", "Listing not found.")
    lst.is_archived = True
    db.session.commit()


def set_listing_availability(owner_id: int, listing_id: int, availability_status: str) -> Listing:
    if availability_status not in (AvailabilityStatus.AVAILABLE.value, AvailabilityStatus.UNAVAILABLE.value):
        raise AppError(
            422,
            "VALIDATION_ERROR",
            "Invalid availability status.",
            {"availability_status": "Must be 'available' or 'unavailable'."},
        )
    biz = get_owner_business(owner_id)
    lst = Listing.query.filter_by(id=listing_id, business_id=biz.id, is_archived=False).first()
    if not lst:
        raise AppError(404, "NOT_FOUND", "Listing not found.")
    lst.availability_status = availability_status
    db.session.commit()
    return lst


def add_listing_image(owner_id: int, listing_id: int, file_storage, alt_text: str | None = None) -> ListingImage:
    biz = get_owner_business(owner_id)
    lst = Listing.query.filter_by(id=listing_id, business_id=biz.id, is_archived=False).first()
    if not lst:
        raise AppError(404, "NOT_FOUND", "Listing not found.")
    if len(lst.images) >= MAX_LISTING_IMAGES:
        raise AppError(409, "LIMIT_REACHED", f"A listing can have at most {MAX_LISTING_IMAGES} images.")

    cleaned_alt = None
    if alt_text is not None:
        try:
            cleaned_alt = clean_text(str(alt_text))
        except ValueError as e:
            raise AppError(422, "VALIDATION_ERROR", "Invalid alt text.", {"alt_text": str(e)})
        if cleaned_alt and len(cleaned_alt) > 120:
            raise AppError(422, "VALIDATION_ERROR", "Alt text too long.", {"alt_text": "Max 120 characters."})

    path = process_and_save_image(file_storage, "listings")
    next_order = max((img.sort_order for img in lst.images), default=-1) + 1
    img = ListingImage(listing_id=lst.id, file_path=path, sort_order=next_order, alt_text=cleaned_alt)
    db.session.add(img)
    db.session.commit()
    return img


def delete_listing_image(owner_id: int, listing_id: int, image_id: int) -> None:
    biz = get_owner_business(owner_id)
    lst = Listing.query.filter_by(id=listing_id, business_id=biz.id, is_archived=False).first()
    if not lst:
        raise AppError(404, "NOT_FOUND", "Listing not found.")
    img = ListingImage.query.filter_by(id=image_id, listing_id=lst.id).first()
    if not img:
        raise AppError(404, "NOT_FOUND", "Image not found.")
    old_path = img.file_path
    db.session.delete(img)
    db.session.commit()
    delete_image_variants(old_path)
