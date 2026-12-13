from datetime import date, datetime, timedelta, timezone
from app.extensions import db
from app.models import (
    AvailabilityStatus,
    Booking,
    BookingStatus,
    BusinessStatus,
    Listing,
    ListingType,
    NotificationType,
)
from app.services.business_service import get_owner_business
from app.services.notification_service import create_notification
from app.utils.datetime_utils import eat_today
from app.utils.errors import AppError
from app.utils.validation import clean_text


def create_booking(student_id: int, data: dict) -> Booking:
    # DT-01 order:
    # 3. Listing exists, not archived -> 404 NOT_FOUND
    try:
        listing_id = int(data.get("listing_id"))
    except (TypeError, ValueError):
        raise AppError(422, "VALIDATION_ERROR", "Listing ID is required.", {"listing_id": "Valid listing_id required."})

    lst = Listing.query.filter_by(id=listing_id, is_archived=False).first()
    if not lst or not lst.business:
        raise AppError(404, "NOT_FOUND", "Listing not found.")

    # 4. Listing is service with accepts_bookings = true -> 422 NOT_BOOKABLE
    ltype = lst.listing_type.value if hasattr(lst.listing_type, "value") else lst.listing_type
    if ltype != ListingType.SERVICE.value or not lst.accepts_bookings:
        raise AppError(422, "NOT_BOOKABLE", "This listing does not accept booking requests.")

    # 5. Business status is approved -> 404 NOT_FOUND
    bstatus = lst.business.status.value if hasattr(lst.business.status, "value") else lst.business.status
    if bstatus != BusinessStatus.APPROVED.value:
        raise AppError(404, "NOT_FOUND", "Business not found.")

    # 6. Listing availability_status = available -> 409 LISTING_UNAVAILABLE
    avail = (
        lst.availability_status.value
        if hasattr(lst.availability_status, "value")
        else lst.availability_status
    )
    if avail != AvailabilityStatus.AVAILABLE.value:
        raise AppError(409, "LISTING_UNAVAILABLE", "This service is currently unavailable.")

    # 7. preferred_date >= today and <= today + 180 days (EAT)
    fields = {}
    raw_date = data.get("preferred_date")
    pref_date = None
    if not isinstance(raw_date, str):
        fields["preferred_date"] = "Preferred date is required (YYYY-MM-DD)."
    else:
        try:
            pref_date = date.fromisoformat(raw_date.strip())
            today = eat_today()
            if pref_date < today or pref_date > today + timedelta(days=180):
                fields["preferred_date"] = "Preferred date must be between today and 180 days from today."
        except ValueError:
            fields["preferred_date"] = "Invalid date format. Use YYYY-MM-DD."

    details = None
    if "details" in data and data["details"] not in (None, ""):
        try:
            details = clean_text(str(data["details"]))
        except ValueError as e:
            fields["details"] = str(e)
        if details and len(details) > 500:
            fields["details"] = "Details must be at most 500 characters."

    if fields:
        raise AppError(422, "VALIDATION_ERROR", "Please correct the highlighted fields.", fields)

    # 8. No existing pending booking by this student for same listing and date -> 409 DUPLICATE_BOOKING
    existing = Booking.query.filter_by(
        student_id=student_id,
        listing_id=lst.id,
        preferred_date=pref_date,
        status=BookingStatus.PENDING.value,
    ).first()
    if existing:
        raise AppError(
            409,
            "DUPLICATE_BOOKING",
            "You already have a pending booking request for this service on that date.",
        )

    booking = Booking(
        listing_id=lst.id,
        business_id=lst.business_id,
        student_id=student_id,
        preferred_date=pref_date,
        details=details,
        status=BookingStatus.PENDING.value,
    )
    db.session.add(booking)
    db.session.flush()

    create_notification(
        user_id=lst.business.owner_id,
        notif_type=NotificationType.BOOKING_SUBMITTED,
        title="New booking request",
        message=f"New request for {lst.name} on {pref_date.isoformat()}.",
        related_type="booking",
        related_id=booking.id,
    )
    db.session.commit()
    return booking


def list_student_bookings(student_id: int, status: str | None = None):
    q = Booking.query.filter_by(student_id=student_id)
    if status:
        if status not in [s.value for s in BookingStatus]:
            raise AppError(422, "VALIDATION_ERROR", "Invalid status filter.", {"status": "Invalid booking status."})
        q = q.filter_by(status=status)
    return q.order_by(Booking.created_at.desc(), Booking.id.desc())


def list_owner_bookings(owner_id: int, status: str | None = None):
    biz = get_owner_business(owner_id)
    q = Booking.query.filter_by(business_id=biz.id)
    if status:
        if status not in [s.value for s in BookingStatus]:
            raise AppError(422, "VALIDATION_ERROR", "Invalid status filter.", {"status": "Invalid booking status."})
        q = q.filter_by(status=status)
    return q.order_by(Booking.created_at.desc(), Booking.id.desc())


def accept_booking(owner_id: int, booking_id: int) -> Booking:
    biz = get_owner_business(owner_id)
    booking = Booking.query.filter_by(id=booking_id, business_id=biz.id).with_for_update().first()
    if not booking:
        raise AppError(404, "NOT_FOUND", "Booking not found.")

    # INC-005: block accept on non-approved business
    bstatus = biz.status.value if hasattr(biz.status, "value") else biz.status
    if bstatus != BusinessStatus.APPROVED.value:
        raise AppError(403, "BUSINESS_NOT_APPROVED", "Your business must be approved to accept bookings.")

    cur_status = booking.status.value if hasattr(booking.status, "value") else booking.status
    if cur_status != BookingStatus.PENDING.value:
        raise AppError(409, "INVALID_STATE", "Only pending bookings can be accepted.")

    booking.status = BookingStatus.ACCEPTED.value
    booking.responded_at = datetime.now(timezone.utc)

    create_notification(
        user_id=booking.student_id,
        notif_type=NotificationType.BOOKING_ACCEPTED,
        title="Booking accepted",
        message=f"Your booking for {booking.listing.name} on {booking.preferred_date.isoformat()} was accepted.",
        related_type="booking",
        related_id=booking.id,
    )
    db.session.commit()
    return booking


def decline_booking(owner_id: int, booking_id: int, reason: str | None = None) -> Booking:
    biz = get_owner_business(owner_id)
    booking = Booking.query.filter_by(id=booking_id, business_id=biz.id).with_for_update().first()
    if not booking:
        raise AppError(404, "NOT_FOUND", "Booking not found.")

    bstatus = biz.status.value if hasattr(biz.status, "value") else biz.status
    if bstatus != BusinessStatus.APPROVED.value:
        raise AppError(403, "BUSINESS_NOT_APPROVED", "Your business must be approved to decline bookings.")

    cur_status = booking.status.value if hasattr(booking.status, "value") else booking.status
    if cur_status != BookingStatus.PENDING.value:
        raise AppError(409, "INVALID_STATE", "Only pending bookings can be declined.")

    cleaned_reason = None
    if reason is not None and str(reason).strip() != "":
        try:
            cleaned_reason = clean_text(str(reason))
        except ValueError as e:
            raise AppError(422, "VALIDATION_ERROR", "Invalid reason.", {"reason": str(e)})
        if len(cleaned_reason) > 300:
            raise AppError(422, "VALIDATION_ERROR", "Reason too long.", {"reason": "Max 300 characters."})

    booking.status = BookingStatus.DECLINED.value
    booking.decline_reason = cleaned_reason
    booking.responded_at = datetime.now(timezone.utc)

    create_notification(
        user_id=booking.student_id,
        notif_type=NotificationType.BOOKING_DECLINED,
        title="Booking declined",
        message=f"Your booking for {booking.listing.name} on {booking.preferred_date.isoformat()} was declined.",
        related_type="booking",
        related_id=booking.id,
    )
    db.session.commit()
    return booking


def cancel_booking(student_id: int, booking_id: int) -> Booking:
    booking = Booking.query.filter_by(id=booking_id, student_id=student_id).with_for_update().first()
    if not booking:
        raise AppError(404, "NOT_FOUND", "Booking not found.")

    cur_status = booking.status.value if hasattr(booking.status, "value") else booking.status
    if cur_status != BookingStatus.PENDING.value:
        raise AppError(409, "INVALID_STATE", "Only pending bookings can be cancelled.")

    booking.status = BookingStatus.CANCELLED.value
    booking.cancelled_at = datetime.now(timezone.utc)

    create_notification(
        user_id=booking.business.owner_id,
        notif_type=NotificationType.BOOKING_CANCELLED,
        title="Booking cancelled",
        message=f"Booking for {booking.listing.name} on {booking.preferred_date.isoformat()} was cancelled.",
        related_type="booking",
        related_id=booking.id,
    )
    db.session.commit()
    return booking
