from datetime import datetime, timezone
from app.extensions import db
from app.models import Announcement, Business, BusinessImage, BusinessStatus, Category
from app.services.activity_log_service import log_activity
from app.utils.errors import AppError
from app.utils.images import delete_image_variants, process_and_save_image
from app.utils.validation import clean_text, normalize_phone, normalize_telegram

MAX_BUSINESS_IMAGES = 8


def get_owner_business(owner_id: int) -> Business:
    biz = Business.query.filter_by(owner_id=owner_id).first()
    if not biz:
        raise AppError(404, "NOT_FOUND", "You have not registered a business yet.")
    return biz


def _validate_business_fields(data: dict, existing: Business | None = None) -> dict:
    fields = {}
    out = {}

    if existing is None or "name" in data:
        try:
            name = clean_text(data.get("name")) if isinstance(data.get("name"), str) else ""
        except ValueError as e:
            fields["name"] = str(e)
            name = ""
        if not name or len(name) < 2 or len(name) > 80:
            fields.setdefault("name", "Business name must be 2–80 characters.")
        else:
            out["name"] = name

    if existing is None or "description" in data:
        try:
            desc = clean_text(data.get("description")) if isinstance(data.get("description"), str) else ""
        except ValueError as e:
            fields["description"] = str(e)
            desc = ""
        if not desc or len(desc) < 20 or len(desc) > 1000:
            fields.setdefault("description", "Description must be 20–1000 characters.")
        else:
            out["description"] = desc

    if existing is None or "location_description" in data:
        try:
            loc = (
                clean_text(data.get("location_description"))
                if isinstance(data.get("location_description"), str)
                else ""
            )
        except ValueError as e:
            fields["location_description"] = str(e)
            loc = ""
        if not loc or len(loc) < 3 or len(loc) > 200:
            fields.setdefault("location_description", "Location description must be 3–200 characters.")
        else:
            out["location_description"] = loc

    if "opening_hours" in data:
        raw_hours = data.get("opening_hours")
        if raw_hours in (None, ""):
            out["opening_hours"] = None
        else:
            try:
                hours = clean_text(str(raw_hours))
            except ValueError as e:
                fields["opening_hours"] = str(e)
                hours = ""
            if len(hours) > 200:
                fields["opening_hours"] = "Opening hours must be at most 200 characters."
            else:
                out["opening_hours"] = hours

    if existing is None or "category_id" in data:
        try:
            cat_id = int(data.get("category_id"))
        except (TypeError, ValueError):
            cat_id = None
            fields["category_id"] = "Valid category is required."
        if cat_id is not None:
            cat = db.session.get(Category, cat_id)
            if not cat:
                fields["category_id"] = "Category does not exist."
            elif not cat.is_active and (existing is None or existing.category_id != cat.id):
                # INC-016: reject inactive category unless unchanged
                fields["category_id"] = "Selected category is not active."
            else:
                out["category_id"] = cat.id

    phone = existing.contact_phone if existing else None
    if "contact_phone" in data:
        raw_phone = data.get("contact_phone")
        if raw_phone in (None, ""):
            phone = None
        else:
            try:
                phone = normalize_phone(str(raw_phone))
            except ValueError as e:
                fields["contact_phone"] = str(e)
        out["contact_phone"] = phone

    tg = existing.contact_telegram if existing else None
    if "contact_telegram" in data:
        raw_tg = data.get("contact_telegram")
        if raw_tg in (None, ""):
            tg = None
        else:
            try:
                tg = normalize_telegram(str(raw_tg))
            except ValueError as e:
                fields["contact_telegram"] = str(e)
        out["contact_telegram"] = tg

    if not fields and not phone and not tg:
        fields["contact_phone"] = "At least one of contact phone or Telegram handle is required."

    if fields:
        raise AppError(422, "VALIDATION_ERROR", "Please correct the highlighted fields.", fields)

    return out


def create_business(owner_id: int, form_data: dict, logo_file=None, cover_file=None) -> Business:
    if Business.query.filter_by(owner_id=owner_id).first():
        raise AppError(409, "BUSINESS_EXISTS", "You already have a registered business.")

    validated = _validate_business_fields(form_data, existing=None)

    logo_path = process_and_save_image(logo_file, "logos") if logo_file and logo_file.filename else None
    try:
        cover_path = process_and_save_image(cover_file, "covers") if cover_file and cover_file.filename else None
    except Exception:
        if logo_path:
            delete_image_variants(logo_path)
        raise

    biz = Business(
        owner_id=owner_id,
        category_id=validated["category_id"],
        name=validated["name"],
        description=validated["description"],
        location_description=validated["location_description"],
        opening_hours=validated.get("opening_hours"),
        contact_phone=validated.get("contact_phone"),
        contact_telegram=validated.get("contact_telegram"),
        logo_path=logo_path,
        cover_path=cover_path,
        status=BusinessStatus.PENDING.value,
        submitted_at=datetime.now(timezone.utc),
    )
    db.session.add(biz)
    db.session.flush()
    log_activity(owner_id, "business.submitted", "business", biz.id)
    db.session.commit()
    return biz


def update_business(owner_id: int, data: dict) -> Business:
    biz = get_owner_business(owner_id)
    validated = _validate_business_fields(data, existing=biz)
    for k, v in validated.items():
        setattr(biz, k, v)
    db.session.commit()
    return biz


def resubmit_business(owner_id: int) -> Business:
    biz = Business.query.filter_by(owner_id=owner_id).with_for_update().first()
    if not biz:
        raise AppError(404, "NOT_FOUND", "Business not found.")
    if biz.status != BusinessStatus.REJECTED:
        raise AppError(409, "INVALID_STATE", "Only rejected businesses can be resubmitted.")
    biz.status = BusinessStatus.PENDING.value
    biz.status_reason = None
    biz.submitted_at = datetime.now(timezone.utc)
    log_activity(owner_id, "business.resubmitted", "business", biz.id)
    db.session.commit()
    return biz


def update_logo(owner_id: int, file_storage) -> Business:
    biz = get_owner_business(owner_id)
    new_path = process_and_save_image(file_storage, "logos")
    old_path = biz.logo_path
    biz.logo_path = new_path
    db.session.commit()
    if old_path:
        delete_image_variants(old_path)
    return biz


def update_cover(owner_id: int, file_storage) -> Business:
    biz = get_owner_business(owner_id)
    new_path = process_and_save_image(file_storage, "covers")
    old_path = biz.cover_path
    biz.cover_path = new_path
    db.session.commit()
    if old_path:
        delete_image_variants(old_path)
    return biz


def add_gallery_image(owner_id: int, file_storage, alt_text: str | None = None) -> BusinessImage:
    biz = get_owner_business(owner_id)
    if len(biz.images) >= MAX_BUSINESS_IMAGES:
        raise AppError(409, "LIMIT_REACHED", f"A business can have at most {MAX_BUSINESS_IMAGES} gallery images.")

    cleaned_alt = None
    if alt_text is not None:
        try:
            cleaned_alt = clean_text(str(alt_text))
        except ValueError as e:
            raise AppError(422, "VALIDATION_ERROR", "Invalid alt text.", {"alt_text": str(e)})
        if cleaned_alt and len(cleaned_alt) > 120:
            raise AppError(422, "VALIDATION_ERROR", "Alt text too long.", {"alt_text": "Max 120 characters."})

    path = process_and_save_image(file_storage, "gallery")
    next_order = max((img.sort_order for img in biz.images), default=-1) + 1
    img = BusinessImage(business_id=biz.id, file_path=path, sort_order=next_order, alt_text=cleaned_alt)
    db.session.add(img)
    db.session.commit()
    return img


def delete_gallery_image(owner_id: int, image_id: int) -> None:
    biz = get_owner_business(owner_id)
    img = BusinessImage.query.filter_by(id=image_id, business_id=biz.id).first()
    if not img:
        raise AppError(404, "NOT_FOUND", "Image not found.")
    old_path = img.file_path
    db.session.delete(img)
    db.session.commit()
    delete_image_variants(old_path)


def reorder_gallery_images(owner_id: int, image_ids: list) -> list[BusinessImage]:
    biz = get_owner_business(owner_id)
    if not isinstance(image_ids, list):
        raise AppError(422, "VALIDATION_ERROR", "image_ids must be a list.", {"image_ids": "Must be a list of IDs."})

    current_ids = {img.id for img in biz.images}
    if len(image_ids) != len(current_ids) or set(image_ids) != current_ids:
        raise AppError(
            422,
            "VALIDATION_ERROR",
            "image_ids must contain the exact set of current gallery image IDs.",
            {"image_ids": "Must match existing gallery images."},
        )

    id_to_img = {img.id: img for img in biz.images}
    for idx, img_id in enumerate(image_ids):
        id_to_img[img_id].sort_order = idx
    db.session.commit()
    return sorted(biz.images, key=lambda x: x.sort_order)


def list_owner_announcements(owner_id: int):
    biz = get_owner_business(owner_id)
    return Announcement.query.filter_by(business_id=biz.id).order_by(
        Announcement.created_at.desc(), Announcement.id.desc()
    )


def create_announcement(owner_id: int, data: dict) -> Announcement:
    biz = get_owner_business(owner_id)
    if biz.status != BusinessStatus.APPROVED:
        raise AppError(403, "BUSINESS_NOT_APPROVED", "Your business must be approved to post announcements.")

    fields = {}
    try:
        title = clean_text(data.get("title")) if isinstance(data.get("title"), str) else ""
    except ValueError as e:
        fields["title"] = str(e)
        title = ""
    if not title or len(title) < 3 or len(title) > 100:
        fields.setdefault("title", "Title must be 3–100 characters.")

    try:
        body = clean_text(data.get("body")) if isinstance(data.get("body"), str) else ""
    except ValueError as e:
        fields["body"] = str(e)
        body = ""
    if not body or len(body) < 3 or len(body) > 1000:
        fields.setdefault("body", "Body must be 3–1000 characters.")

    if fields:
        raise AppError(422, "VALIDATION_ERROR", "Please correct the highlighted fields.", fields)

    ann = Announcement(business_id=biz.id, title=title, body=body)
    db.session.add(ann)
    db.session.commit()
    return ann


def delete_announcement(owner_id: int, announcement_id: int) -> None:
    biz = get_owner_business(owner_id)
    ann = Announcement.query.filter_by(id=announcement_id, business_id=biz.id).first()
    if not ann:
        raise AppError(404, "NOT_FOUND", "Announcement not found.")
    db.session.delete(ann)
    db.session.commit()
