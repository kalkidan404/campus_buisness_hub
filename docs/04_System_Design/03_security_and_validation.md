# 22. Security and Validation Requirements

Security requirements are numbered NFR-SEC-01..11 (`docs/02_Requirements_Analysis/03_non_functional_requirements.md`). This file defines how they are met.

## 22.1 Authentication and sessions

| Control | Specification |
|---|---|
| Password hashing | `werkzeug.security.generate_password_hash` (scrypt default) |
| Password policy | ≥ 8 chars, ≥ 1 letter, ≥ 1 digit, ≤ 128 chars |
| Session cookie | `HttpOnly`, `Secure` (prod), `SameSite=Lax`, session lifetime 7 days (requires `session.permanent = True` at login plus `PERMANENT_SESSION_LIFETIME`; otherwise Flask issues a browser-session cookie), "remember me" not provided in v1 |
| Session fixation | Session regenerated at login |
| Deactivation | `user_loader` returns `None` when `is_active = false`, invalidating the session |
| CSRF | Token via `GET /auth/csrf`; header `X-CSRF-Token` required on POST/PUT/PATCH/DELETE; missing/invalid → 403 `CSRF_FAILED` |
| Login errors | Generic message for unknown email vs wrong password |
| Rate limits | Login 10/min/IP; register 5/min/IP; booking create 20/hour/user; review create/report 20/hour/user. **Open INC-001:** NFR-SEC-08 gives 10/min/IP for registration too; these values are the interim rule. **Open INC-002:** see deployment §4 on worker count and limiter storage. |

## 22.2 Authorization

1. Every non-public endpoint is decorated with `@login_required` and `@roles_required(...)`.
2. Ownership checks (service layer): resource's `business_id` must equal the caller's business id; student resources must have `student_id = current_user.id`.
3. Public endpoints must filter on `businesses.status = 'approved'`, `listings.is_archived = false`, `reviews.status = 'visible'`.
4. Not-found vs forbidden: for another owner's resources return **404**; for wrong role return **403**.

## 22.3 Input validation (server-side, authoritative)

Client-side validation is for UX only. All limits below are enforced by marshmallow schemas **and**, where noted, by DB constraints.

| Field | Rule |
|---|---|
| `full_name` | 2–80 chars, trimmed |
| `email` | valid format, ≤ 254 chars, lower-cased, unique (DB unique on lower(email)) |
| `password` | see policy above |
| `phone` | optional; digits with optional leading `+`, 9–15 digits; normalized |
| `telegram_handle` | optional; `^@?[A-Za-z0-9_]{5,32}$`, stored without `@` |
| `business.name` | 2–80 chars; unique case-insensitively among non-rejected businesses (proposal). **Open INC-006:** the data dictionary defines no such constraint and the API defines no error code, so do not enforce it until decided |
| `business.description` | 20–1000 chars |
| `business.location_description` | 3–200 chars |
| `business.opening_hours` | optional, ≤ 200 chars |
| `business` contacts | at least one of phone / telegram_handle present (FR-BIZ-01) |
| `announcement.title` / `body` | 3–100 / 3–1000 chars |
| `listing.name` | 2–80 chars |
| `listing.description` | 0–1000 chars |
| `listing.price` | optional; decimal ≥ 0, ≤ 9 999 999.99 (DB `numeric(10,2)` + check) |
| `listing.price_note` | optional ≤ 40 chars |
| `image.alt_text` | optional ≤ 120 chars (business and listing images) |
| `booking.preferred_date` | ISO date, ≥ today (EAT) and ≤ today + 180 days |
| `booking.details` | optional ≤ 500 chars |
| `review.rating` | integer 1–5 (DB check) |
| `review.comment` | optional ≤ 1000 chars |
| `report.reason` | enum `spam, offensive, false_info, other` |
| `report.details` | optional ≤ 300 chars; required when reason = `other` |
| `decline_reason` | optional ≤ 300 chars |
| `rejection_reason` / `suspension_reason` | required, 5–300 chars |
| `category.name` | 2–40 chars, unique case-insensitive |
| search `q` | ≤ 80 chars; wildcards `%` `_` escaped |

Text fields: strip leading/trailing whitespace, reject control characters, preserve Unicode (Amharic must round-trip).

## 22.4 File upload security

- Allowed types: JPEG, PNG, WebP (verify magic bytes, not just extension/Content-Type).
- Max 5 MB per file, max pixel dimensions 6000×6000.
- Re-encode with Pillow (strips metadata/EXIF, including GPS) and write only derived sizes.
- Random UUID filenames; user filenames never used in paths.
- Served from `/uploads/` as static files with `X-Content-Type-Options: nosniff`; no script execution.

## 22.5 Transport and headers

HTTPS only in production (HSTS). Headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Content-Security-Policy` (self + font provider if Google Fonts is used).

## 22.6 Data protection

- Student phone visible only to the booked business's owner and admins (NFR-DAT-01); never included in public payloads.
- Public review payload exposes `reviewer_display` (e.g., "Selam T."), never email.
- `password_hash` never serialized.
- Logs exclude passwords, tokens, cookies.

## 22.7 Error handling

Unhandled exceptions → 500 with generic envelope; details logged server-side. Validation errors → 422 with field map. Never return stack traces.

## 22.8 Threats considered

| Threat | Mitigation |
|---|---|
| SQL injection | ORM, parameterized queries only |
| XSS (stored via reviews, descriptions) | React escaping; no raw HTML rendering; CSP |
| CSRF | §22.1 |
| Brute force | Rate limiting, generic errors |
| Privilege escalation | Server-side role + ownership checks; role not settable via API after registration; `role=admin` rejected at registration |
| IDOR on bookings/listings | Ownership checks, 404 for foreign resources |
| Malicious upload | §22.4 |
| Fake business listings | Admin approval, suspension |
| Review abuse | One per student, reports, moderation, rate limits |
