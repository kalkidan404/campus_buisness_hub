from datetime import datetime, timezone
from flask import session
from flask_login import login_user, logout_user
from sqlalchemy import func
from werkzeug.security import check_password_hash, generate_password_hash

from app.extensions import db
from app.models import User, UserRole
from app.utils.errors import AppError
from app.utils.validation import (
    EMAIL_RE,
    clean_text,
    normalize_phone,
    normalize_telegram,
    validate_password_policy,
)


def register_user(data: dict) -> User:
    fields = {}

    raw_name = data.get("full_name")
    try:
        full_name = clean_text(raw_name) if isinstance(raw_name, str) else ""
    except ValueError as e:
        fields["full_name"] = str(e)
        full_name = ""
    if not full_name or len(full_name) < 2 or len(full_name) > 80:
        fields.setdefault("full_name", "Full name must be 2–80 characters.")

    raw_email = data.get("email")
    email = raw_email.strip().lower() if isinstance(raw_email, str) else ""
    if not email or len(email) > 254 or not EMAIL_RE.match(email):
        fields["email"] = "Please enter a valid email address."
    elif User.query.filter(func.lower(User.email) == email).first():
        fields["email"] = "Email is already registered."

    password = data.get("password") or ""
    pw_err = validate_password_policy(password)
    if pw_err:
        fields["password"] = pw_err

    role = data.get("role")
    if role not in (UserRole.STUDENT.value, UserRole.OWNER.value):
        fields["role"] = "Role must be 'student' or 'owner'."

    phone = None
    if "phone" in data and data["phone"] not in (None, ""):
        try:
            phone = normalize_phone(str(data["phone"]))
        except ValueError as e:
            fields["phone"] = str(e)

    if fields:
        raise AppError(422, "VALIDATION_ERROR", "Please correct the highlighted fields.", fields)

    user = User(
        full_name=full_name,
        email=email,
        password_hash=generate_password_hash(password),
        phone=phone,
        role=role,
        is_active=True,
    )
    db.session.add(user)
    db.session.commit()

    session.clear()
    login_user(user)
    session.permanent = True
    return user


def login_with_credentials(data: dict) -> User:
    raw_email = data.get("email")
    password = data.get("password")
    if not isinstance(raw_email, str) or not isinstance(password, str):
        raise AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.")

    email = raw_email.strip().lower()
    user = User.query.filter(func.lower(User.email) == email).first()
    if not user or not check_password_hash(user.password_hash, password):
        raise AppError(401, "INVALID_CREDENTIALS", "Invalid email or password.")

    if not user.is_active:
        raise AppError(403, "ACCOUNT_DEACTIVATED", "Your account has been deactivated.")

    session.clear()
    login_user(user)
    session.permanent = True
    user.last_login_at = datetime.now(timezone.utc)
    db.session.commit()
    return user


def logout_current_user() -> None:
    logout_user()
    session.clear()


def update_profile(user: User, data: dict) -> User:
    fields = {}

    if "full_name" in data:
        raw_name = data.get("full_name")
        try:
            full_name = clean_text(raw_name) if isinstance(raw_name, str) else ""
        except ValueError as e:
            fields["full_name"] = str(e)
            full_name = ""
        if not full_name or len(full_name) < 2 or len(full_name) > 80:
            fields.setdefault("full_name", "Full name must be 2–80 characters.")
        else:
            user.full_name = full_name

    if "phone" in data:
        raw_phone = data.get("phone")
        if raw_phone in (None, ""):
            user.phone = None
        else:
            try:
                user.phone = normalize_phone(str(raw_phone))
            except ValueError as e:
                fields["phone"] = str(e)

    if "telegram_handle" in data:
        raw_tg = data.get("telegram_handle")
        if raw_tg in (None, ""):
            user.telegram_handle = None
        else:
            try:
                user.telegram_handle = normalize_telegram(str(raw_tg))
            except ValueError as e:
                fields["telegram_handle"] = str(e)

    if fields:
        raise AppError(422, "VALIDATION_ERROR", "Please correct the highlighted fields.", fields)

    db.session.commit()
    return user


def change_password(user: User, data: dict) -> None:
    fields = {}
    current_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""

    if not check_password_hash(user.password_hash, current_password):
        fields["current_password"] = "Current password is incorrect."

    pw_err = validate_password_policy(new_password)
    if pw_err:
        fields["new_password"] = pw_err

    if fields:
        raise AppError(422, "VALIDATION_ERROR", "Please correct the highlighted fields.", fields)

    user.password_hash = generate_password_hash(new_password)
    db.session.commit()
