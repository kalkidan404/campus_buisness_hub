from flask import request

from app.utils.errors import AppError


def parse_pagination(default_per_page: int = 12, max_per_page: int = 50) -> tuple[int, int]:
    raw_page = request.args.get("page", "1")
    raw_per_page = request.args.get("per_page", str(default_per_page))
    try:
        page = int(raw_page)
        per_page = int(raw_per_page)
    except (TypeError, ValueError):
        raise AppError(
            422,
            "VALIDATION_ERROR",
            "Invalid pagination parameters.",
            {"page": "Page and per_page must be integers."},
        )
    if page < 1:
        page = 1
    if per_page < 1:
        per_page = default_per_page
    if per_page > max_per_page:
        per_page = max_per_page
    return page, per_page


def paginate_query(query, page: int, per_page: int, serializer):
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    return {
        "items": [serializer(item) for item in pagination.items],
        "page": page,
        "per_page": per_page,
        "total": pagination.total,
    }
