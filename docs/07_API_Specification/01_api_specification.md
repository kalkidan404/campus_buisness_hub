# 18. API Specification

REST/JSON. Base path **`/api/v1`**. Same-origin as the SPA (see architecture §15.1).

## 18.1 Conventions

| Topic | Rule |
|---|---|
| Content type | `application/json` unless marked **multipart** |
| Auth | Session cookie. `GET /auth/me` returns the current user or 401 |
| CSRF | All `POST/PUT/PATCH/DELETE` require header `X-CSRF-Token` (from EP-01), else 403 `CSRF_FAILED` |
| IDs | Integers in paths. JSON keys are `snake_case` |
| Dates | `date`: `YYYY-MM-DD` (EAT). `datetime`: ISO-8601 UTC with `Z` |
| Pagination | Query `page` (default 1), `per_page` (default 12, max 50). Response `{items, page, per_page, total}` |
| Money | `price` as JSON number (ETB, 2 dp) or `null` |
| Image object | `{ "id": 1, "alt_text": "...", "urls": {"thumb": "/uploads/..", "card": "/uploads/..", "full": "/uploads/.."} }` |
| Not-owned resource | 404 (not 403) |

### Error envelope
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Please correct the highlighted fields.",
             "fields": { "email": "Email is already registered." } } }
```
`fields` appears only for 422.

### Status and error codes

| HTTP | Code | When |
|---|---|---|
| 400 | `BAD_REQUEST` | Malformed JSON |
| 401 | `UNAUTHENTICATED` | No session |
| 401 | `INVALID_CREDENTIALS` | Login failure (generic) |
| 403 | `FORBIDDEN` | Wrong role |
| 403 | `CSRF_FAILED` | Missing/invalid CSRF token |
| 403 | `ACCOUNT_DEACTIVATED` | Login by deactivated user |
| 403 | `BUSINESS_NOT_APPROVED` | Owner action needing an approved business |
| 403 | `CANNOT_REPORT_OWN` | Reporting own review |
| 404 | `NOT_FOUND` | Missing or not visible/owned |
| 409 | `INVALID_STATE` | Illegal status transition |
| 409 | `ALREADY_REVIEWED` / `ALREADY_REPORTED` / `DUPLICATE_BOOKING` / `BUSINESS_EXISTS` / `LISTING_UNAVAILABLE` / `CATEGORY_IN_USE` / `LIMIT_REACHED` | Conflicts |
| 413 | `FILE_TOO_LARGE` | Upload > 5 MB |
| 415 | `UNSUPPORTED_MEDIA` | Not JPEG/PNG/WebP |
| 422 | `VALIDATION_ERROR` | Field errors (rules: security doc §22.3) |
| 422 | `NOT_BOOKABLE` | Listing not a bookable service |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `SERVER_ERROR` | Unexpected |

## 18.2 Object shapes

```jsonc
// User
{ "id": 7, "full_name": "Selam Tadesse", "email": "s@example.com", "phone": "+251911000000",
  "telegram_handle": "selam_t", "role": "student", "created_at": "2026-12-06T08:00:00Z" }

// Category
{ "id": 1, "name": "Food and beverages", "sort_order": 1, "is_active": true }

// BusinessSummary (public cards)
{ "id": 3, "name": "Kebe Coffee", "category": {"id":1,"name":"Food and beverages"},
  "short_description": "First 140 chars…", "location_description": "Near Gate 2",
  "logo_url": "/uploads/..", "cover_url": "/uploads/..",
  "rating_avg": 4.6, "rating_count": 12 }

// BusinessDetail (public profile) = BusinessSummary + 
{ "description": "...", "opening_hours": "Mon–Sat 8:00–18:00",
  "contact_phone": "+2519...", "contact_telegram": "kebecoffee",
  "gallery": [ImageObject], "listing_count": 8, "created_at": "..." }

// Owner/Admin view of business = BusinessDetail +
{ "status": "pending", "status_reason": null, "submitted_at": "...", "reviewed_at": null }

// Listing
{ "id": 21, "business_id": 3, "listing_type": "service", "name": "Haircut", "description": "...",
  "price": 150.00, "price_note": "per cut", "availability_status": "available",
  "accepts_bookings": true, "images": [ImageObject] }

// Announcement
{ "id": 4, "title": "Open on holiday", "body": "...", "created_at": "..." }

// Review (public)
{ "id": 9, "business_id": 3, "rating": 5, "comment": "...", "reviewer_display": "Selam T.",
  "created_at": "...", "updated_at": "...", "is_mine": false }

// Booking (student view)
{ "id": 15, "listing": {"id":21,"name":"Haircut"}, "business": {"id":3,"name":"Kebe Coffee"},
  "preferred_date": "2026-12-10", "details": "...", "status": "pending",
  "decline_reason": null, "created_at": "...", "responded_at": null }
// Booking (owner view) adds: "student": {"full_name": "Selam Tadesse", "phone": "+2519..."}

// Notification
{ "id": 2, "type": "booking_accepted", "title": "Booking accepted", "message": "...",
  "related_type": "booking", "related_id": 15, "is_read": false, "created_at": "..." }
```

## 18.3 Endpoints

Auth column: **Pub** public · **Any** any logged-in · **S** student · **O** owner · **A** admin.

### Authentication and account (Module A)

| ID | Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|---|
| EP-01 | `GET /auth/csrf` | Pub | — | 200 `{csrf_token}` | — |
| EP-02 | `POST /auth/register` | Pub | `{full_name, email, password, phone?, role: "student"\|"owner"}` | 201 User (session started) | 422, 429. `role: "admin"` → 422 |
| EP-03 | `POST /auth/login` | Pub | `{email, password}` | 200 User | 401 `INVALID_CREDENTIALS`, 403 `ACCOUNT_DEACTIVATED`, 429 |
| EP-04 | `POST /auth/logout` | Any | — | 204 | 401 |
| EP-05 | `GET /auth/me` | Any | — | 200 User (+ `business_status` for owners: `null\|pending\|approved\|rejected\|suspended`) | 401 |
| EP-06 | `PATCH /users/me` | Any | `{full_name?, phone?, telegram_handle?}` | 200 User | 401, 422 |
| EP-07 | `POST /users/me/password` | Any | `{current_password, new_password}` | 204 | 401, 422 (`current_password` wrong → field error) |

### Public discovery (Module D, C read side)

| ID | Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|---|
| EP-08 | `GET /categories` | Pub | — | 200 `[Category]` active only, ordered | — |
| EP-09 | `GET /businesses` | Pub | Query: `q?`, `category_id?`, `sort?` = `newest`(default)\|`rating`\|`name`, `page?`, `per_page?` | 200 paged `[BusinessSummary]`, approved only | 422 bad params |
| EP-10 | `GET /businesses/{id}` | Pub | — | 200 BusinessDetail. Non-approved → 404 unless caller is that business's owner or an admin (then owner/admin view incl. `status`) | 404 |
| EP-11 | `GET /businesses/{id}/listings` | Pub | Query `type?` = `product`\|`service` | 200 `[Listing]` non-archived (visibility as EP-10) | 404 |
| EP-12 | `GET /listings/{id}` | Pub | — | 200 Listing + `business: BusinessSummary` | 404 |
| EP-13 | `GET /businesses/{id}/announcements` | Pub | `page?` | 200 paged `[Announcement]` newest first | 404 |
| EP-14 | `GET /businesses/{id}/reviews` | Pub | `page?`, `per_page?` | 200 `{items:[Review], page, per_page, total, rating_avg, rating_count, distribution:{"1":n..."5":n}, my_review: Review\|null}` visible only; `my_review` present for logged-in student | 404 |

### Owner: business (Module B)

| ID | Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|---|
| EP-15 | `POST /owner/business` | O | **multipart**: `name, description, category_id, location_description, opening_hours?, contact_phone?, contact_telegram?, logo?, cover?` | 201 owner business view, `status: pending` | 409 `BUSINESS_EXISTS`, 422, 413, 415 |
| EP-16 | `GET /owner/business` | O | — | 200 owner business view incl. `gallery`, `status`, `status_reason` | 404 if none |
| EP-17 | `PATCH /owner/business` | O | JSON: any of `name, description, category_id, location_description, opening_hours, contact_phone, contact_telegram` | 200 owner view (applies immediately, D-02) | 404, 422 |
| EP-18 | `POST /owner/business/resubmit` | O | — | 200 owner view, `status: pending` | 409 `INVALID_STATE` unless `rejected` |
| EP-19 | `PUT /owner/business/logo` | O | **multipart** `file` | 200 `{logo_url}` | 413, 415 |
| EP-20 | `PUT /owner/business/cover` | O | **multipart** `file` | 200 `{cover_url}` | 413, 415 |
| EP-21 | `POST /owner/business/images` | O | **multipart** `file, alt_text?` | 201 ImageObject | 409 `LIMIT_REACHED` (8), 413, 415 |
| EP-22 | `DELETE /owner/business/images/{image_id}` | O | — | 204 | 404 |
| EP-23 | `PUT /owner/business/images/order` | O | `{image_ids: [..]}` (must be exactly the current set) | 200 `[ImageObject]` | 422 |
| EP-24 | `GET /owner/announcements` | O | `page?` | 200 paged `[Announcement]` | 404 |
| EP-25 | `POST /owner/announcements` | O | `{title, body}` | 201 Announcement | 403 `BUSINESS_NOT_APPROVED`, 422 |
| EP-26 | `DELETE /owner/announcements/{id}` | O | — | 204 | 404 |

### Owner: listings (Module C)

| ID | Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|---|
| EP-27 | `GET /owner/listings` | O | `include_archived?` (default false), `type?` | 200 `[Listing]` | 404 no business |
| EP-28 | `POST /owner/listings` | O | `{listing_type, name, description?, price?, price_note?, availability_status?, accepts_bookings?}` | 201 Listing | 403 `BUSINESS_NOT_APPROVED`, 422 (DT-06) |
| EP-29 | `PATCH /owner/listings/{id}` | O | any of the EP-28 fields (type cannot change) | 200 Listing | 404, 422 |
| EP-30 | `DELETE /owner/listings/{id}` | O | — | 204 (archives) | 404 |
| EP-31 | `PATCH /owner/listings/{id}/availability` | O | `{availability_status}` | 200 Listing | 404, 422 |
| EP-32 | `POST /owner/listings/{id}/images` | O | **multipart** `file, alt_text?` | 201 ImageObject | 409 `LIMIT_REACHED` (5), 413, 415, 404 |
| EP-33 | `DELETE /owner/listings/{id}/images/{image_id}` | O | — | 204 | 404 |

### Bookings (Module E)

| ID | Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|---|
| EP-34 | `GET /owner/bookings` | O | `status?`, `page?` | 200 paged `[Booking owner view]` newest first | 404 no business |
| EP-35 | `POST /owner/bookings/{id}/accept` | O | — | 200 Booking | 404, 409 `INVALID_STATE` |
| EP-36 | `POST /owner/bookings/{id}/decline` | O | `{reason?}` | 200 Booking | 404, 409 `INVALID_STATE` |
| EP-37 | `POST /bookings` | S | `{listing_id, preferred_date, details?}` | 201 Booking (student view) | Per DT-01 order: 401, 403, 404, 422 `NOT_BOOKABLE`, 404 (business not approved), 409 `LISTING_UNAVAILABLE`, 422 (`preferred_date` in the past or more than 180 days ahead), 409 `DUPLICATE_BOOKING`, 429 |
| EP-38 | `GET /bookings` | S | `status?`, `page?` | 200 paged `[Booking student view]` | — |
| EP-39 | `POST /bookings/{id}/cancel` | S | — | 200 Booking | 404, 409 `INVALID_STATE` |

### Reviews (Module F)

| ID | Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|---|
| EP-40 | `POST /businesses/{id}/reviews` | S | `{rating, comment?}` | 201 Review | 404, 409 `ALREADY_REVIEWED`, 422, 429 |
| EP-41 | `PATCH /reviews/{id}` | S | `{rating?, comment?}` | 200 Review | 404 (not own / hidden), 422 |
| EP-42 | `POST /reviews/{id}/report` | S | `{reason, details?}` | 201 `{id, status:"open"}` | 403 `CANNOT_REPORT_OWN`, 404, 409 `ALREADY_REPORTED`, 422, 429 |

### Notifications (Module E)

| ID | Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|---|
| EP-43 | `GET /notifications` | Any | `unread_only?`, `page?` | 200 paged `[Notification]` + `unread_count` | — |
| EP-44 | `POST /notifications/{id}/read` | Any | — | 200 Notification | 404 |
| EP-45 | `POST /notifications/read-all` | Any | — | 204 | — |

### Administration (Module G, B approval, F moderation)

| ID | Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|---|
| EP-46 | `GET /admin/dashboard` | A | — | 200 `{pending_businesses, approved_businesses, suspended_businesses, users:{student,owner,admin}, bookings:{pending,accepted,declined,cancelled}, open_reports}` | — |
| EP-47 | `GET /admin/businesses` | A | `status?`, `q?`, `page?` | 200 paged `[owner/admin business view + owner:{id,full_name,email}]` | — |
| EP-48 | `GET /admin/businesses/{id}` | A | — | 200 full submission view | 404 |
| EP-49 | `POST /admin/businesses/{id}/approve` | A | — | 200 business | 404, 409 `INVALID_STATE` (not pending) |
| EP-50 | `POST /admin/businesses/{id}/reject` | A | `{reason}` (required) | 200 business | 409, 422 |
| EP-51 | `POST /admin/businesses/{id}/suspend` | A | `{reason}` (required) | 200 business | 409 (not approved), 422 |
| EP-52 | `POST /admin/businesses/{id}/reinstate` | A | — | 200 business | 409 (not suspended) |
| EP-53 | `GET /admin/users` | A | `role?`, `is_active?`, `q?`, `page?` | 200 paged `[User + is_active, last_login_at]` | — |
| EP-54 | `PATCH /admin/users/{id}` | A | `{is_active}` | 200 User | 422 (self-deactivation), 404 |
| EP-55 | `GET /admin/categories` | A | — | 200 `[Category + business_count]` incl. inactive | — |
| EP-56 | `POST /admin/categories` | A | `{name, sort_order?}` | 201 Category | 422 (duplicate) |
| EP-57 | `PATCH /admin/categories/{id}` | A | `{name?, sort_order?, is_active?}` | 200 Category | 404, 422 |
| EP-58 | `DELETE /admin/categories/{id}` | A | — | 204 | 409 `CATEGORY_IN_USE`, 404 |
| EP-59 | `GET /admin/review-reports` | A | `status?` (default `open`), `page?` | 200 paged `[{id, reason, details, status, created_at, reporter:{id,full_name}, review:{id, rating, comment, status, business:{id,name}, author:{id,full_name}}}]` | — |
| EP-60 | `POST /admin/review-reports/{id}/dismiss` | A | — | 200 report | 404, 409 (not open) |
| EP-61 | `POST /admin/review-reports/{id}/uphold` | A | — | 200 report; review hidden; rating recalculated | 404, 409 |
| EP-62 | `POST /admin/reviews/{id}/hide` | A | — | 200 review | 404, 409 (already hidden) |
| EP-63 | `POST /admin/reviews/{id}/restore` | A | — | 200 review | 404, 409 (not hidden) |
| EP-64 | `GET /admin/activity` | A | `action?`, `entity_type?`, `page?`, `per_page?` | 200 paged `[{id, actor:{id,full_name}\|null, action, entity_type, entity_id, details, created_at}]` | — |

### Infrastructure

| ID | Method & path | Auth | Request | Success | Errors |
|---|---|---|---|---|---|
| EP-65 | `GET /health` | Pub | — | 200 `{"status":"ok"}` (also checks DB connectivity; 503 if DB unreachable). Not a business feature; used for uptime checks | — |

## 18.4 Side effects (must be implemented in the service layer)

| Endpoint | Side effects |
|---|---|
| EP-15, EP-18 | Log `business.submitted` / `business.resubmitted` |
| EP-37 | Notify business owner (`booking_submitted`) |
| EP-35, EP-36 | Set `responded_at`; notify student (`booking_accepted` / `booking_declined`) |
| EP-39 | Set `cancelled_at`; notify owner (`booking_cancelled`) |
| EP-40, EP-41, EP-61, EP-62, EP-63 | Recompute `rating_avg`, `rating_count` in same transaction |
| EP-49..EP-52 | Set `reviewed_by`, `reviewed_at`, `status_reason`; notify owner (`business_approved/rejected/suspended/reinstated`); log activity |
| EP-54 | Log `user.deactivated` / `user.reactivated` |
| EP-56, EP-57 | Log `category.*` |
| EP-60..EP-63 | Set `resolved_by`, `resolved_at` (reports); log `report.*` / `review.*` |

## Audit notes: open items affecting this document

These items were found during the 2026-12-08 documentation audit. The text above is unchanged. Until the team decides, implement the **interim rule**. Full detail: `docs/10_Implementation_Handoff/audit/03_pending_decisions.md`.

- **INC-003 (EP-43..45):** documented for "Any" logged-in user, but no administrator notification events exist. Administrators receive an empty list.
- **INC-005 (EP-35, EP-36):** no error is defined for a business that is no longer approved. *Interim:* `403 BUSINESS_NOT_APPROVED`.
- **INC-009 (missing endpoint):** no admin endpoint lists reviews independently of reports. A read-only `GET /admin/reviews?status=&business_id=&page=` is *recommended but not added*, because adding an endpoint changes the contract.
- **INC-010 (EP-08):** no `business_count` on categories. Recommended addition (approved businesses only) is pending approval.
- **INC-011 (EP-09):** `sort=newest` ordering key undefined. *Interim:* `reviewed_at DESC, id DESC`.
- **INC-012 (EP-47):** ordering for `status=pending` undefined. *Interim:* `submitted_at ASC`.
- **INC-016 (EP-17):** it is not stated whether `category_id` may be changed to an inactive category. *Interim:* reject an inactive category unless it equals the business's current category (`422`, field `category_id`).
- **INC-017 (EP-48):** "full submission view" is not defined. *Interim:* the EP-47 item shape (business view plus `owner`) plus `gallery`.
- **INC-015 (EP-41):** an author whose review was hidden receives `404`. FR-REV-02 does not mention this case. *Interim:* keep `404`.
