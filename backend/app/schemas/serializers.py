from app.utils.datetime_utils import to_iso_utc
from app.utils.images import image_urls


def serialize_user(user, include_business_status: bool = False, include_admin_fields: bool = False) -> dict:
    data = {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "telegram_handle": user.telegram_handle,
        "role": user.role.value if hasattr(user.role, "value") else user.role,
        "created_at": to_iso_utc(user.created_at),
    }
    if include_business_status and data["role"] == "owner":
        biz = user.business
        data["business_status"] = (
            (biz.status.value if hasattr(biz.status, "value") else biz.status) if biz else None
        )
    if include_admin_fields:
        data["is_active"] = user.is_active
        data["last_login_at"] = to_iso_utc(user.last_login_at)
    return data


def serialize_category(cat, business_count: int | None = None) -> dict:
    data = {
        "id": cat.id,
        "name": cat.name,
        "sort_order": cat.sort_order,
        "is_active": cat.is_active,
    }
    if business_count is not None:
        data["business_count"] = business_count
    return data


def serialize_image(img) -> dict:
    return {
        "id": img.id,
        "alt_text": img.alt_text,
        "urls": image_urls(img.file_path),
    }


def _primary_url(path: str | None, size: str = "card") -> str | None:
    urls = image_urls(path)
    return urls[size] if urls else None


def _serialize_listing_preview(lst) -> dict:
    first_img = lst.images[0] if getattr(lst, "images", None) else None
    thumb_url = _primary_url(first_img.file_path, "thumb") if first_img else None
    return {
        "id": lst.id,
        "name": lst.name,
        "listing_type": lst.listing_type.value if hasattr(lst.listing_type, "value") else lst.listing_type,
        "price": float(lst.price) if lst.price is not None else None,
        "price_note": lst.price_note,
        "accepts_bookings": lst.accepts_bookings,
        "availability_status": (
            lst.availability_status.value
            if hasattr(lst.availability_status, "value")
            else lst.availability_status
        ),
        "thumb_url": thumb_url,
    }


def serialize_business_summary(biz) -> dict:
    desc = biz.description or ""
    short_desc = desc[:140] + ("…" if len(desc) > 140 else "")
    active_listings = [lst for lst in (biz.listings or []) if not lst.is_archived]
    return {
        "id": biz.id,
        "name": biz.name,
        "category": {"id": biz.category.id, "name": biz.category.name} if biz.category else None,
        "short_description": short_desc,
        "location_description": biz.location_description,
        "opening_hours": biz.opening_hours,
        "logo_url": _primary_url(biz.logo_path, "thumb"),
        "cover_url": _primary_url(biz.cover_path, "card"),
        "rating_avg": float(biz.rating_avg) if biz.rating_avg is not None else None,
        "rating_count": biz.rating_count,
        "listings_preview": [_serialize_listing_preview(lst) for lst in active_listings[:2]],
    }


def serialize_business_detail(biz, listing_count: int | None = None) -> dict:
    data = serialize_business_summary(biz)
    data["cover_url"] = _primary_url(biz.cover_path, "full")
    if listing_count is None:
        listing_count = sum(1 for lst in biz.listings if not lst.is_archived)
    data.update(
        {
            "description": biz.description,
            "opening_hours": biz.opening_hours,
            "contact_phone": biz.contact_phone,
            "contact_telegram": biz.contact_telegram,
            "gallery": [serialize_image(img) for img in biz.images],
            "listing_count": listing_count,
            "created_at": to_iso_utc(biz.created_at),
        }
    )
    return data


def serialize_business_owner_view(biz, include_owner: bool = False) -> dict:
    data = serialize_business_detail(biz)
    data.update(
        {
            "status": biz.status.value if hasattr(biz.status, "value") else biz.status,
            "status_reason": biz.status_reason,
            "submitted_at": to_iso_utc(biz.submitted_at),
            "reviewed_at": to_iso_utc(biz.reviewed_at),
        }
    )
    if include_owner and biz.owner:
        data["owner"] = {
            "id": biz.owner.id,
            "full_name": biz.owner.full_name,
            "email": biz.owner.email,
        }
    return data


def serialize_listing(lst, include_business: bool = False) -> dict:
    data = {
        "id": lst.id,
        "business_id": lst.business_id,
        "listing_type": lst.listing_type.value if hasattr(lst.listing_type, "value") else lst.listing_type,
        "name": lst.name,
        "description": lst.description,
        "price": float(lst.price) if lst.price is not None else None,
        "price_note": lst.price_note,
        "availability_status": (
            lst.availability_status.value
            if hasattr(lst.availability_status, "value")
            else lst.availability_status
        ),
        "accepts_bookings": lst.accepts_bookings,
        "is_archived": lst.is_archived,
        "images": [serialize_image(img) for img in lst.images],
    }
    if include_business and lst.business:
        data["business"] = serialize_business_summary(lst.business)
    return data


def serialize_announcement(ann) -> dict:
    return {
        "id": ann.id,
        "title": ann.title,
        "body": ann.body,
        "created_at": to_iso_utc(ann.created_at),
    }


def _reviewer_display(full_name: str) -> str:
    parts = full_name.strip().split()
    if len(parts) >= 2:
        return f"{parts[0]} {parts[1][0].upper()}."
    return parts[0] if parts else "Student"


def serialize_review(rev, current_user_id: int | None = None) -> dict:
    return {
        "id": rev.id,
        "business_id": rev.business_id,
        "rating": rev.rating,
        "comment": rev.comment,
        "reviewer_display": _reviewer_display(rev.student.full_name) if rev.student else "Student",
        "created_at": to_iso_utc(rev.created_at),
        "updated_at": to_iso_utc(rev.updated_at),
        "is_mine": current_user_id is not None and rev.student_id == current_user_id,
    }


def serialize_booking(booking, owner_view: bool = False) -> dict:
    data = {
        "id": booking.id,
        "listing": {"id": booking.listing.id, "name": booking.listing.name} if booking.listing else None,
        "business": {"id": booking.business.id, "name": booking.business.name} if booking.business else None,
        "preferred_date": booking.preferred_date.isoformat(),
        "details": booking.details,
        "status": booking.status.value if hasattr(booking.status, "value") else booking.status,
        "decline_reason": booking.decline_reason,
        "created_at": to_iso_utc(booking.created_at),
        "responded_at": to_iso_utc(booking.responded_at),
    }
    if owner_view and booking.student:
        data["student"] = {
            "full_name": booking.student.full_name,
            "phone": booking.student.phone,
        }
    return data


def serialize_notification(notif) -> dict:
    return {
        "id": notif.id,
        "type": notif.type.value if hasattr(notif.type, "value") else notif.type,
        "title": notif.title,
        "message": notif.message,
        "related_type": notif.related_type,
        "related_id": notif.related_id,
        "is_read": notif.is_read,
        "created_at": to_iso_utc(notif.created_at),
    }


def serialize_review_report(rep) -> dict:
    rev = rep.review
    return {
        "id": rep.id,
        "reason": rep.reason.value if hasattr(rep.reason, "value") else rep.reason,
        "details": rep.details,
        "status": rep.status.value if hasattr(rep.status, "value") else rep.status,
        "created_at": to_iso_utc(rep.created_at),
        "reporter": {"id": rep.reporter.id, "full_name": rep.reporter.full_name} if rep.reporter else None,
        "review": {
            "id": rev.id,
            "rating": rev.rating,
            "comment": rev.comment,
            "status": rev.status.value if hasattr(rev.status, "value") else rev.status,
            "business": {"id": rev.business.id, "name": rev.business.name} if rev.business else None,
            "author": {"id": rev.student.id, "full_name": rev.student.full_name} if rev.student else None,
        }
        if rev
        else None,
    }


def serialize_activity_log(log) -> dict:
    return {
        "id": log.id,
        "actor": {"id": log.actor.id, "full_name": log.actor.full_name} if log.actor else None,
        "action": log.action,
        "entity_type": log.entity_type,
        "entity_id": log.entity_id,
        "details": log.details,
        "created_at": to_iso_utc(log.created_at),
    }
