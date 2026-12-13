from flask import jsonify
from flask_wtf.csrf import CSRFError
from werkzeug.exceptions import HTTPException


class AppError(Exception):
    """Domain/service error mapped to the standard JSON error envelope."""

    def __init__(self, status_code: int, code: str, message: str, fields: dict | None = None):
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message
        self.fields = fields


def error_response(status_code: int, code: str, message: str, fields: dict | None = None):
    payload = {"error": {"code": code, "message": message}}
    if fields and status_code == 422:
        payload["error"]["fields"] = fields
    return jsonify(payload), status_code


def register_error_handlers(app):
    @app.errorhandler(AppError)
    def handle_app_error(err: AppError):
        return error_response(err.status_code, err.code, err.message, err.fields)

    @app.errorhandler(CSRFError)
    def handle_csrf_error(err: CSRFError):
        return error_response(403, "CSRF_FAILED", "Invalid or missing CSRF token.")

    @app.errorhandler(413)
    def handle_file_too_large(err):
        return error_response(413, "FILE_TOO_LARGE", "Uploaded file exceeds the 5 MB limit.")

    @app.errorhandler(429)
    def handle_rate_limit(err):
        return error_response(429, "RATE_LIMITED", "Too many requests. Please try again later.")

    @app.errorhandler(HTTPException)
    def handle_http_exception(err: HTTPException):
        code_map = {
            400: ("BAD_REQUEST", "Malformed request."),
            401: ("UNAUTHENTICATED", "Authentication required."),
            403: ("FORBIDDEN", "You do not have permission to perform this action."),
            404: ("NOT_FOUND", "The requested resource was not found."),
            405: ("BAD_REQUEST", "Method not allowed."),
        }
        code, default_msg = code_map.get(err.code, ("SERVER_ERROR", "An unexpected error occurred."))
        return error_response(err.code or 500, code, default_msg)

    @app.errorhandler(Exception)
    def handle_unexpected(err: Exception):
        app.logger.exception("Unhandled exception: %s", err)
        return error_response(500, "SERVER_ERROR", "An unexpected error occurred.")
