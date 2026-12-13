from functools import wraps
from flask_login import current_user

from app.utils.errors import AppError


def login_required_api(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not current_user.is_authenticated:
            raise AppError(401, "UNAUTHENTICATED", "Authentication required.")
        return fn(*args, **kwargs)

    return wrapper


def roles_required(*roles: str):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if not current_user.is_authenticated:
                raise AppError(401, "UNAUTHENTICATED", "Authentication required.")
            if current_user.role not in roles:
                raise AppError(403, "FORBIDDEN", "You do not have permission to perform this action.")
            return fn(*args, **kwargs)

        return wrapper

    return decorator
