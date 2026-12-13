from datetime import date, datetime, timezone
from zoneinfo import ZoneInfo

EAT = ZoneInfo("Africa/Addis_Ababa")


def eat_today() -> date:
    return datetime.now(EAT).date()


def to_iso_utc(dt: datetime | None) -> str | None:
    if dt is None:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    else:
        dt = dt.astimezone(timezone.utc)
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")
