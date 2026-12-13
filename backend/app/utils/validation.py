import re

CONTROL_CHAR_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
PHONE_RE = re.compile(r"^\+?\d{9,15}$")
TELEGRAM_RE = re.compile(r"^@?([A-Za-z0-9_]{5,32})$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def clean_text(value: str | None) -> str | None:
    if value is None:
        return None
    trimmed = value.strip()
    if CONTROL_CHAR_RE.search(trimmed):
        raise ValueError("Text contains invalid control characters.")
    return trimmed


def normalize_phone(value: str | None) -> str | None:
    if value is None:
        return None
    cleaned = re.sub(r"[\s\-()]", "", value.strip())
    if not cleaned:
        return None
    if not PHONE_RE.match(cleaned):
        raise ValueError("Phone must be 9–15 digits with optional leading +.")
    return cleaned


def normalize_telegram(value: str | None) -> str | None:
    if value is None:
        return None
    cleaned = value.strip()
    if not cleaned:
        return None
    m = TELEGRAM_RE.match(cleaned)
    if not m:
        raise ValueError("Telegram handle must be 5–32 letters, digits, or underscores.")
    return m.group(1)


def validate_password_policy(password: str) -> str | None:
    if not isinstance(password, str):
        return "Password must be a string."
    if len(password) < 8 or len(password) > 128:
        return "Password must be 8–128 characters long."
    if not any(c.isalpha() for c in password):
        return "Password must contain at least one letter."
    if not any(c.isdigit() for c in password):
        return "Password must contain at least one digit."
    return None


def escape_ilike(term: str) -> str:
    return term.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
