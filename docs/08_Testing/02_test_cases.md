# 21b. Test Cases

Format: ID · Requirement(s) · Preconditions · Steps · Expected. "API" cases run against endpoints (EP-xx). Unless stated, the CSRF header is sent. Status codes and error codes are from `07_API_Specification`.

## AUTH

| ID | Req | Steps | Expected |
|---|---|---|---|
| TC-AUTH-01 | FR-AUTH-01 | POST register as student with valid data | 201; user role `student`; session set; password stored hashed |
| TC-AUTH-02 | FR-AUTH-02 | Register with role `owner` | 201; role `owner` |
| TC-AUTH-03 | FR-AUTH-01 | Register with existing email (different case) | 422, `fields.email` |
| TC-AUTH-04 | NFR-SEC-02 | Register with password "abcdefgh" (no digit) and "abc123" (short) | 422 each |
| TC-AUTH-05 | FR-AUTH-02 (BR-13) | Register with role `admin` | 422; no user created |
| TC-AUTH-06 | FR-AUTH-03 | Login valid | 200; cookie `HttpOnly`, `SameSite=Lax` |
| TC-AUTH-07 | NFR-SEC-10 | Login wrong password vs unknown email | Both 401 `INVALID_CREDENTIALS`, identical body |
| TC-AUTH-08 | FR-AUTH-08 | Deactivate user, then login | 403 `ACCOUNT_DEACTIVATED` |
| TC-AUTH-09 | FR-AUTH-08 | Logged-in user is deactivated, makes request | 401 |
| TC-AUTH-10 | FR-AUTH-04 | Logout then GET /auth/me | 204 then 401 |
| TC-AUTH-11 | FR-AUTH-05 | PATCH /users/me name, phone, telegram | 200; values updated; invalid phone → 422 |
| TC-AUTH-12 | FR-AUTH-06 | Change password with wrong current / correct current | 422 field `current_password` / 204; old password no longer works |
| TC-AUTH-13 | FR-AUTH-07 | Call each protected endpoint as each role | Matches permission matrix (401/403) |
| TC-AUTH-14 | NFR-SEC-04 | POST without CSRF header | 403 `CSRF_FAILED` |
| TC-AUTH-15 | NFR-SEC-08 | 11 login attempts in 1 minute from one IP | 429 `RATE_LIMITED` |

## BIZ

| ID | Req | Steps | Expected |
|---|---|---|---|
| TC-BIZ-01 | FR-BIZ-01 | Owner POST /owner/business valid multipart | 201; status `pending`; logged `business.submitted` |
| TC-BIZ-02 | FR-BIZ-01 | Submit without phone and telegram | 422 |
| TC-BIZ-03 | FR-BIZ-01 (BR-03) | Owner submits second business | 409 `BUSINESS_EXISTS` |
| TC-BIZ-04 | FR-BIZ-09 | Visitor GET /businesses and /businesses/{id} for pending business | Not in list; 404 |
| TC-BIZ-05 | FR-BIZ-02 | Admin lists businesses `status=pending` | Includes submission |
| TC-BIZ-06 | FR-BIZ-03 | Admin approves pending | 200 `approved`; reviewer/time set; owner notified `business_approved`; business public |
| TC-BIZ-07 | FR-BIZ-04 | Admin rejects without reason / with reason | 422 / 200 `rejected`, reason stored, owner notified |
| TC-BIZ-08 | FR-BIZ-03 (BR-02) | Approve an already approved business | 409 `INVALID_STATE` |
| TC-BIZ-09 | FR-BIZ-05 | Owner views rejected business, edits, resubmits | `status_reason` visible; after resubmit `pending` |
| TC-BIZ-10 | FR-BIZ-06 | Owner PATCH profile on approved business | 200; change visible publicly at once (D-02) |
| TC-BIZ-11 | FR-BIZ-07 | Upload 9th gallery image | 409 `LIMIT_REACHED`; reorder with wrong id set → 422 |
| TC-BIZ-12 | FR-BIZ-08 | Owner publishes announcement (approved) / (pending) | 201 / 403 `BUSINESS_NOT_APPROVED` |
| TC-BIZ-13 | FR-BIZ-10 | Admin suspends then reinstates | Hidden publicly while suspended; booking creation blocked; reinstated returns public |
| TC-BIZ-14 | NFR-SEC-09 | Owner A GETs/PATCHes owner B's resources by guessing ids | 404 |
| TC-BIZ-15 | FR-BIZ-02 | Non-admin calls /admin/businesses | 403 |

## PRD

| ID | Req | Steps | Expected |
|---|---|---|---|
| TC-PRD-01 | FR-PRD-01 | Create product and service (approved business) | 201 each |
| TC-PRD-02 | FR-PRD-07 (DT-06) | Create product with `accepts_bookings=true` | 422 |
| TC-PRD-03 | FR-PRD-04 | Price −1 / `null` / 150.50 | 422 / 201 "Contact for price" / 201 |
| TC-PRD-04 | NFR-REL-01 | Insert product with accepts_bookings=true directly in DB | CHECK constraint violation |
| TC-PRD-05 | FR-PRD-02 | Edit listing; try to change type | Fields updated; type change ignored/422 |
| TC-PRD-06 | FR-PRD-03 | Archive listing | 204; hidden publicly; existing bookings remain |
| TC-PRD-07 | FR-PRD-05 | Upload 6th image | 409 `LIMIT_REACHED` |
| TC-PRD-08 | FR-PRD-06 | Set availability `unavailable` | Public shows unavailable; booking → 409 |
| TC-PRD-09 | FR-PRD-08 | Public GET listing | Contains name, type, description, price, note, images, availability, `accepts_bookings` |
| TC-PRD-10 | NFR-SEC-07 | Upload `.exe` renamed `.jpg`; 6 MB image; valid PNG | 415; 413; 201 with re-encoded derived sizes and no EXIF |

## DSC

| ID | Req | Steps | Expected |
|---|---|---|---|
| TC-DSC-01 | FR-DSC-01 | GET /businesses | Approved only; card fields present; paginated 12 |
| TC-DSC-02 | FR-DSC-02 | `q=coffee`; `q` matching a listing name; `q` in Amharic | Matches business name/description/listing name; Unicode OK |
| TC-DSC-03 | FR-DSC-03 | `category_id=1` | Only that category |
| TC-DSC-04 | FR-DSC-06 | `sort=rating`, `name`, `newest`; `per_page=100` | Correct order; per_page capped/422 |
| TC-DSC-05 | FR-DSC-04, 05 | GET profile | Contains contacts, hours, location, gallery, listing_count |
| TC-DSC-06 | FR-DSC-07 | Landing loads | Six categories + featured sections |
| TC-DSC-07 | NFR-SEC-05 | `q=%` and `q=_` | Treated literally (escaped) |
| TC-DSC-08 | FR-ADM-03, FR-DSC-03 | Deactivate a category | Not in GET /categories; businesses keep it |

## BKG

| ID | Req | Steps | Expected |
|---|---|---|---|
| TC-BKG-01 | FR-BKG-01 | Student books bookable service for tomorrow | 201 `pending`; owner notification `booking_submitted` |
| TC-BKG-02 | FR-BKG-02 (DT-01) | Book as visitor / as owner | 401 / 403 |
| TC-BKG-03 | FR-BKG-02 (DT-01) | Book non-bookable service / product | 422 `NOT_BOOKABLE` |
| TC-BKG-04 | FR-BKG-02 (DT-01) | Book unavailable / archived listing | 409 `LISTING_UNAVAILABLE` / 404 |
| TC-BKG-05 | FR-BKG-02 (DT-01) | Book past date / beyond 180 days | 422 |
| TC-BKG-06 | FR-BKG-02 (D-19) | Book same listing + date twice while first pending | 409 `DUPLICATE_BOOKING`; after first is declined → allowed |
| TC-BKG-07 | FR-BKG-03 | Student GET /bookings | Only own; filter by status |
| TC-BKG-08 | FR-BKG-04 | Cancel pending / cancel accepted | 200 `cancelled`, owner notified / 409 |
| TC-BKG-09 | FR-BKG-04 | Student cancels another student's booking | 404 |
| TC-BKG-10 | FR-BKG-05 | Owner lists bookings | Only own business; includes student name/phone |
| TC-BKG-11 | FR-BKG-06 | Owner accepts pending | 200 `accepted`; `responded_at` set; student notified |
| TC-BKG-12 | FR-BKG-07 | Owner declines with reason | 200 `declined`; reason visible to student |
| TC-BKG-13 | FR-BKG-06, FR-BKG-07 (BR-06) | Accept a cancelled booking; decline an accepted booking | 409 `INVALID_STATE` |
| TC-BKG-14 | FR-BKG-04, FR-BKG-06 (BR-06) | Accept and cancel simultaneously | Exactly one succeeds; other 409 |
| TC-BKG-15 | NFR-DAT-01 | Inspect public endpoints and other students' responses | Student phone never present |
| TC-BKG-16 | FR-BIZ-10 | Book on suspended business | 404 |
| TC-BKG-17 | FR-BKG-08 | Notifications list; mark one read; read-all | Unread count updates; only own notifications accessible |

## REV

| ID | Req | Steps | Expected |
|---|---|---|---|
| TC-REV-01 | FR-REV-01 | Student reviews approved business rating 5 | 201 `visible`; `rating_avg` 5.0, count 1 |
| TC-REV-02 | FR-REV-01 (BR-07) | Same student reviews same business again | 409 `ALREADY_REVIEWED` |
| TC-REV-03 | NFR-REL-01 | Insert duplicate (business, student) via DB | Unique violation |
| TC-REV-04 | FR-REV-01 | Rating 0 / 6 / "x"; comment > 1000 | 422 |
| TC-REV-05 | FR-REV-01 (D-03) | Owner / admin / visitor posts a review | 403 / 403 / 401 |
| TC-REV-06 | FR-REV-02 | Student edits own review (rating 5→3) | 200; average recalculated; "edited" marker |
| TC-REV-07 | FR-REV-02 | Edit another student's review | 404 |
| TC-REV-08 | FR-REV-03 (BR-08) | Three reviews 5, 4, 3 | avg 4.0, count 3; hide one → recalculated; all hidden → `null`, 0 |
| TC-REV-09 | FR-REV-04 | Report another's review / own / twice | 201 / 403 `CANNOT_REPORT_OWN` / 409 |
| TC-REV-10 | FR-REV-04 | Reason `other` without details | 422 |
| TC-REV-11 | FR-REV-06 | Admin dismisses | Report `dismissed`; review visible |
| TC-REV-12 | FR-REV-06, BR-10 | Admin upholds | Report `upheld`; review `hidden`; not in public list; average recalculated; logged |
| TC-REV-13 | FR-REV-06 | Admin hides then restores review directly | Statuses change; average recalculated both times |
| TC-REV-14 | FR-REV-07, NFR-DAT-03 | Public reviews payload | `reviewer_display` like "Selam T."; no email |
| TC-REV-15 | NFR-SEC-06 | Comment `<script>alert(1)</script>` | Stored as text; rendered literally in UI |

## ADM

| ID | Req | Steps | Expected |
|---|---|---|---|
| TC-ADM-01 | FR-ADM-01 | GET /admin/dashboard with known fixtures | Counts exactly match DB |
| TC-ADM-02 | FR-ADM-02 | Deactivate/reactivate a user | 200; logged |
| TC-ADM-03 | FR-ADM-02 (BR-12) | Admin deactivates self | 422 |
| TC-ADM-04 | FR-ADM-03 | Create category; duplicate (case-insensitive) | 201 / 422 |
| TC-ADM-05 | FR-ADM-03 (BR-11) | Delete category in use / unused | 409 `CATEGORY_IN_USE` / 204 |
| TC-ADM-06 | FR-ADM-03 | Rename, reorder, deactivate | Reflected in GET /categories ordering and visibility |
| TC-ADM-07 | FR-ADM-04 | Perform approval, rejection, suspension, user toggle, category change, moderation | One activity row each with actor and entity |
| TC-ADM-08 | FR-ADM-05 | Run seed script twice | Admin and six categories exist once (idempotent) |
| TC-ADM-09 | FR-AUTH-07 | Student/owner call any /admin endpoint | 403 |

## UI

| ID | Req | Steps | Expected |
|---|---|---|---|
| TC-UI-01 | FR-UI-01 | Toggle theme, reload | Theme persists |
| TC-UI-02 | FR-UI-02 | Clear storage; emulate `prefers-color-scheme: dark` | Dark on first visit, no flash |
| TC-UI-03 | NFR-USA-05 | Computed colours on key components in both themes | Match `tokens.css` values |
| TC-UI-04 | NFR-MNT-03 | grep for hex outside `tokens.css` | None |
| TC-UI-05 | NFR-USA-01 | Viewports 360, 768, 1280 | No horizontal scroll; layouts per page specs |
| TC-UI-06 | NFR-USA-02 | Landing → profile | ≤ 3 interactions |
| TC-UI-07 | NFR-USA-04 | Throttle/fail API | Loading, empty, error states appear on lists |
| TC-UI-08 | NFR-ACC-01 | axe on P-01..P-08, P-10, P-17 both themes | 0 serious/critical |
| TC-UI-09 | NFR-ACC-02 | Keyboard-only run of E2E-03 | Completable; focus visible; modal traps/restores |
| TC-UI-10 | NFR-ACC-04 | Inspect status badges | Icon + text present |
| TC-UI-11 | NFR-ACC-05 | Emulate reduced motion | No transitions |
| TC-UI-12 | NFR-ACC-06 | Measure touch targets at 360 px | ≥ 44×44 |
| TC-UI-13 | FR-AUTH-07 | Visit `/owner` as visitor/student/admin | Login redirect with `next` / not-available / not-available |
| TC-UI-14 | NFR-USA-03 | Submit each form (P-05, P-06, P-07, P-09, P-11, P-13) with a server-side validation error | Inline field-specific messages appear; all entered values are preserved; focus moves to the first error |

## SEC / NFR

| ID | Req | Steps | Expected |
|---|---|---|---|
| TC-SEC-01 | NFR-SEC-01 | Inspect DB password column | Hash format, never plain |
| TC-SEC-02 | NFR-SEC-05 | SQL metacharacters in all text inputs and `q` | Treated as data; no errors/leakage |
| TC-SEC-03 | NFR-SEC-03 | Production config response headers/cookies | HTTPS redirect, HSTS, Secure cookie, security headers (§22.5) |
| TC-SEC-04 | NFR-SEC-06 | Search code for `dangerouslySetInnerHTML` | None on user content |
| TC-SEC-05 | NFR-REL-03 | Force an exception | 500 generic envelope; no trace |
| TC-SEC-06 | NFR-SEC-11 | Repo scan | No secrets committed; `.env.example` only |
| TC-PERF-01 | NFR-PERF-01 | Load 50 users on EP-09 | p95 ≤ 500 ms |
| TC-PERF-02 | NFR-PERF-02/03 | Lighthouse mobile on P-02 | LCP ≤ 3 s; card images ≤ 150 KB |
| TC-PERF-03 | NFR-PERF-04 | Request `per_page=500` | Capped at 50 or 422 |
| TC-PRT-01 | NFR-PRT-01 | Run E2E on Chromium, Firefox, WebKit | Pass |
| TC-DAT-01 | NFR-DAT-04 | Create booking near midnight EAT | Date validated against EAT "today"; timestamps stored UTC |
| TC-MNT-01 | NFR-MNT-02 | Fresh DB → `flask db upgrade` | Schema matches data dictionary |

## QA / process verification (requirements verified by inspection or tooling)

| ID | Req | Check | Expected |
|---|---|---|---|
| TC-QA-01 | NFR-MNT-01 | Inspect backend structure | One blueprint per module A–G; route handlers contain no business rules; services own transactions (architecture §15.2) |
| TC-QA-02 | NFR-MNT-04 | Run pytest with coverage | Service-layer coverage ≥ 70% |
| TC-QA-03 | NFR-MNT-05 | Run Flake8, Black --check, ESLint, Prettier --check | No errors |
| TC-QA-04 | NFR-PRT-02 | Run backend tests on Python 3.11+ against PostgreSQL 15+, build frontend on Node 20 LTS+ | Pass |
| TC-QA-05 | NFR-PRT-03 | Search code for hard-coded secrets, URLs, paths; start app with only environment variables | No hard-coded configuration; app starts from `.env` only |
| TC-QA-06 | NFR-REL-04 | Take a `pg_dump` backup of the production database and restore it into an empty database | Restore succeeds; row counts match |
| TC-QA-07 | NFR-DAT-02 | Review public business pages and API payloads | Only contact details the owner entered for public display appear |

## E2E

| ID | Journey | Result |
|---|---|---|
| TC-E2E-01..06 | See Test Strategy §8 | Each completes on desktop and 360 px mobile, in light and dark mode |

## Manual UAT checklist (visual identity and content)
1. Light palette uses only approved colours and derived tones; Taupe never used for text.
2. Dark palette uses Obsidian/Umber surfaces; Gold limited to primary actions, links, rating star, focus; Crimson only for destructive/error.
3. Landing, marketplace, profile, listing, booking modal, auth, owner dashboard and admin dashboard all follow the same type, spacing and card system in both modes.
4. Business profile and listing imagery are presented per design system §5, with fallbacks for missing images.
5. No generic Bootstrap blue, no default navbar/card styling visible.
6. Amharic text in a business description renders correctly.
