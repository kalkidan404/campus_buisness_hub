# Implementation Guide

For the coding agent that will build Campus Business Hub. This guide consolidates what the other documents already decide. It adds no features. Where the documents were silent, the guide states the derivable clarification and tags it with its register ID (`INC-nnn`); where a team decision is still open, it states the **interim rule** (`audit/03_pending_decisions.md`).

Read `00_START_HERE.md` first. In any conflict, `docs/README.md` §1 gives the authority order.

## 1. Verified technology stack

Each decision below was checked against the project files during the audit.

| Layer | Decision | Where confirmed |
|---|---|---|
| Frontend | React, JavaScript (not TypeScript), Bootstrap 5 CSS only plus React-Bootstrap, React Router, Vite | Brief §6; stack review §1, #3, #9, #11, #13 |
| Backend | Python 3.11+, Flask REST API, blueprints per module, service layer | Architecture §15.2; NFR-MNT-01, NFR-PRT-02 |
| Authentication | Flask-Login server-side session cookie, Flask-WTF CSRF token in `X-CSRF-Token`, same-origin deployment | Stack review #1, #2; D-14; security §22.1 |
| Database | PostgreSQL 15+, Flask-SQLAlchemy, Flask-Migrate, `pg_trgm`, driver psycopg 3 | Data dictionary; stack review #8; INC-022 |
| Validation, limits, images | marshmallow, Flask-Limiter, Pillow | Stack review #5–#7 (⚑ approval items) |
| Server | Nginx + Gunicorn on Linux | Deployment §4 |
| Version control | Git and GitHub | Brief §6; deployment §7 |

Not used, deliberately: Redux, TypeScript, GraphQL, WebSockets, Elasticsearch, Redis, Celery, payment SDKs, Next.js, FastAPI, Django, MySQL.

## 2. Repository layout to create

Only the folders below receive code. Do not add other top-level folders.

```
Campus-Business-Hub/
├── backend/
│   ├── app/
│   │   ├── __init__.py            # create_app(), registers blueprints and error handlers
│   │   ├── config.py              # Config classes selected by APP_ENV
│   │   ├── extensions.py          # db, migrate, login_manager, limiter, csrf
│   │   ├── models/                # one module per table group; enums defined once
│   │   ├── schemas/               # marshmallow request and response schemas
│   │   ├── services/              # business rules (see §6)
│   │   ├── blueprints/            # auth, users, businesses, listings, discovery,
│   │   │                          # bookings, reviews, notifications, admin, owner
│   │   └── utils/                 # roles_required, pagination, storage, images, errors
│   ├── migrations/                # Flask-Migrate
│   ├── scripts/seed.py            # registered as `flask seed`
│   ├── tests/{unit,api,security}/
│   ├── wsgi.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── main.jsx  App.jsx  routes.jsx
│   │   ├── api/  context/  components/  pages/  styles/  utils/
│   ├── index.html                 # includes the no-flash theme script
│   ├── vite.config.js             # dev proxy for /api and /uploads
│   ├── package.json
│   └── .env.example
├── database/                      # optional SQL helpers only
└── tests/e2e/                     # Playwright, including tests/e2e/a11y/
```

`frontend/src/styles/tokens.css` is a copy of `design/design_system/tokens.css`. Do not edit the copy; change the source and recopy.

## 3. Local setup (exact sequence)

Prerequisites: Python 3.11+, Node 20 LTS+, PostgreSQL 15+ with permission to create extensions.

```
# 1. Database
createdb cbh_dev
createdb cbh_test

# 2. Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env              # then set SECRET_KEY and DATABASE_URL
flask db upgrade                  # creates the schema (and pg_trgm)
flask seed                        # admin account and six categories; safe to run twice
flask run --port 5000

# 3. Frontend (second terminal)
cd frontend
npm install
cp .env.example .env
npm run dev                       # http://localhost:5173, proxies /api and /uploads to :5000
```

Acceptance: opening `http://localhost:5173` shows the landing page; `GET /api/v1/categories` returns six categories.

## 4. Environment variables

| Variable | Required | Example | Notes |
|---|---|---|---|
| `APP_ENV` | yes | `development` | `development`, `testing` or `production`. Selects the config class. `FLASK_ENV` is obsolete (INC-024) |
| `FLASK_APP` | yes | `wsgi:app` | For the `flask` CLI |
| `SECRET_KEY` | yes | long random string | App must refuse to start in production without it |
| `DATABASE_URL` | yes | `postgresql+psycopg://user:pass@localhost:5432/cbh_dev` | |
| `SESSION_COOKIE_SECURE` | prod | `true` | |
| `UPLOAD_DIR` | yes | `/var/lib/cbh/uploads` | Writable by the app user; outside the code tree |
| `UPLOAD_URL_PREFIX` | yes | `/uploads` | |
| `MAX_UPLOAD_MB` | no | `5` | |
| `RATELIMIT_STORAGE_URI` | no | `memory://` | See INC-002 for the worker-count consequence |
| `TIMEZONE` | no | `Africa/Addis_Ababa` | Used for "today" in booking-date checks |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | seed only | | Never committed |
| `LOG_LEVEL` | no | `INFO` | |
| `VITE_API_BASE` (frontend) | no | `/api/v1` | |

`.env` is git-ignored; only `.env.example` is committed.

## 5. Database initialization and migrations

1. Models mirror `06_Database_Design/02_data_dictionary.md` exactly: names, types, lengths, defaults, NOT NULL, UNIQUE, CHECK and foreign-key delete actions.
2. The first migration runs `CREATE EXTENSION IF NOT EXISTS pg_trgm;` before creating indexes.
3. Review every autogenerated migration by hand. Alembic does not reliably detect these items, so write them explicitly:
   - PostgreSQL enum types (create, and add values with `ALTER TYPE ... ADD VALUE`);
   - the unique index on `lower(users.email)` and `lower(categories.name)`;
   - the partial unique index on `bookings(student_id, listing_id, preferred_date) WHERE status = 'pending'`;
   - GIN trigram indexes on `businesses.name`, `businesses.description`, `listings.name`;
   - CHECK constraints: `businesses` contact check, `listings.price >= 0`, `listings.accepts_bookings = false OR listing_type = 'service'`, `reviews.rating BETWEEN 1 AND 5`.
4. `flask db upgrade` on an empty database must produce a schema that matches the data dictionary (TC-MNT-01).
5. `flask seed` creates the admin from `ADMIN_*` variables and inserts the six categories with `sort_order` 1–6. It must be idempotent (TC-ADM-08).
6. `flask recompute-ratings` recalculates `rating_avg` and `rating_count` from visible reviews and reports differences.
7. Timestamps are `timestamptz` in UTC; "today" for booking dates is computed in `Africa/Addis_Ababa`.

## 6. Backend implementation expectations

**Layering (architecture §15.2).** Route handlers parse and validate input (marshmallow), call one service function and serialize the result. Business rules, transactions, notifications and activity-log writes live in `services/`. Models hold schema and constraints only.

**Services and the rules they own**

| Service | Rules |
|---|---|
| `auth_service` | BR-13 (only student/owner self-register), password policy, deactivation, session regeneration |
| `business_service` | BR-01, BR-02, BR-03 status machine; reviewer fields; resubmission; notifications; activity log |
| `listing_service` | BR-04; archive instead of delete; image limits (8 and 5) |
| `discovery_service` | Approved-only filters, `ILIKE` search with escaped wildcards, sorting, pagination |
| `booking_service` | BR-05, BR-06, DT-01, DT-02; notifications; `SELECT ... FOR UPDATE` on status changes |
| `review_service` | BR-07..BR-10, DT-04, DT-05; recompute rating aggregate in the same transaction |
| `notification_service` | Event creation per FR-BKG-08 only (INC-003) |
| `admin_service` | Approvals, suspension, users (BR-12), categories (BR-11), moderation, activity log |

**Transactions and concurrency.** One database transaction per service call. Lock the business, booking, review or report row with `with_for_update()` before any status change; return `409 INVALID_STATE` when the row is no longer in the expected state (TC-BKG-14).

**HTTP behaviour (API spec §18.1).**
- Base path `/api/v1`. JSON keys `snake_case`.
- Every error uses the envelope `{ "error": { "code", "message", "fields"? } }` with the codes in the API spec. No stack traces.
- Pagination `page`, `per_page` (default 12, maximum 50), response `{items, page, per_page, total}`.
- Resources the caller does not own return `404`; a wrong role returns `403`.
- Public endpoints filter on approved businesses, non-archived listings and visible reviews.
- `GET /health` (EP-65) returns `{"status":"ok"}` after a trivial database query.

**Interim rules from the register (apply until decided)**
- Booking accept/decline on a non-approved business returns `403 BUSINESS_NOT_APPROVED` (INC-005).
- No administrator notifications (INC-003).
- `sort=newest` orders by `reviewed_at DESC, id DESC`; pending businesses in EP-47 order by `submitted_at ASC` (INC-011, INC-012).
- EP-17 rejects an inactive `category_id` unless unchanged (INC-016). A hidden review cannot be edited (INC-015).
- EP-48 returns the EP-47 item shape plus `gallery` (INC-017).
- Phone is optional; the owner sees "No phone provided" if absent (INC-007).
- Do not enforce business-name uniqueness (INC-006).

**Uploads.** Validate magic bytes (JPEG, PNG, WebP), limit 5 MB and 6000×6000 px, re-encode with Pillow (strips EXIF), save random UUID filenames and the three derived sizes `thumb` 320, `card` 640, `full` 1600. Do not store the original upload (stack review #5). Access goes through a `storage` interface (`save`, `delete`, `url`). In development Flask serves `UPLOAD_DIR` at `UPLOAD_URL_PREFIX` (INC-020); in production Nginx does.

## 7. Authentication and authorization requirements

1. **Registration:** `student` or `owner` only; any other role returns 422 (BR-13). Passwords: 8–128 characters, at least one letter and one digit; hashed with Werkzeug (scrypt).
2. **Login:** generic `401 INVALID_CREDENTIALS` for unknown email and wrong password (identical bodies); `403 ACCOUNT_DEACTIVATED` only after a correct password (DT-07). Regenerate the session at login. Set `session.permanent = True` and `PERMANENT_SESSION_LIFETIME = 7 days` (INC-023).
3. **Cookies:** `HttpOnly`, `SameSite=Lax`, `Secure` in production.
4. **CSRF:** `GET /auth/csrf` returns a token; every `POST`, `PUT`, `PATCH`, `DELETE` (including login and register) must send `X-CSRF-Token`, otherwise `403 CSRF_FAILED`.
5. **Deactivated users:** the `user_loader` returns `None` when `is_active` is false, which ends the session on the next request.
6. **Authorization:** decorators `@login_required` and `@roles_required(...)` on every non-public endpoint; ownership verified in the service layer; the permission matrix in `01_Project_Overview/06_user_roles_and_permissions.md` is the test oracle (TC-AUTH-13).
7. **Rate limits (interim, INC-001):** login 10/min/IP, register 5/min/IP, booking create 20/hour/user, review create and report 20/hour/user. Run one Gunicorn worker per INC-002 so the in-memory counters are correct.
8. **Admin accounts** exist only through `flask seed`.

## 8. Frontend implementation expectations

**Foundations.** Import Bootstrap CSS, then `tokens.css`. Do not load Bootstrap's JavaScript bundle. Self-host or load Cormorant Garamond (600) and DM Sans (400, 500, 700) with `display=swap`. Icons: Bootstrap Icons.

**Theme.** A script in `index.html` sets `data-theme` (and `data-bs-theme`) before first paint from `localStorage["cbh-theme"]`, falling back to `prefers-color-scheme`. All storage access is wrapped in try/catch. The header toggle persists the choice (FR-UI-01, FR-UI-02).

**Styling rules.** Components use only semantic tokens (`--color-*`, `--space-*`, `--radius-*`, `--fs-*`); no hexadecimal colour appears outside `tokens.css` (TC-UI-04). Do not use stock `.btn-primary`, `.card` or `.navbar` classes or utility colour classes. Build the components listed in `05_UI_UX_Design/03_component_specifications.md` with the `cbh-` prefix. Gold and crimson are restrained accents.

**Routing and guards.** Routes are those in the page specification route map. Unauthenticated access to a protected route redirects to `/login?next=<path>`; a wrong role shows P-23. After login honour `next`; otherwise Student → `/businesses`, Owner → `/owner` (INC-004), Admin → `/admin`.

**API client.** One `fetch` wrapper: `credentials: "same-origin"`, JSON, fetches the CSRF token once and sends it on every mutating call, maps the error envelope to field errors and toasts, redirects to login on `401 UNAUTHENTICATED`, and retries the CSRF fetch once on `403 CSRF_FAILED`. State is held with React state and context; no state library.

**Every list page** implements loading skeleton, empty state and error state with retry (NFR-USA-04). **Every form** shows inline errors from the `fields` map, keeps entered values on error and disables submit while pending (NFR-USA-03).

**Accessibility.** WCAG 2.1 AA: visible focus ring, skip link, labelled controls, focus moves to the page `<h1>` after navigation, modals trap and restore focus, star input is a radio group, status never conveyed by colour alone, `prefers-reduced-motion` honoured, touch targets at least 44 px.

**Performance.** Lazy-load images below the fold, set width and height, use API-supplied sizes (`thumb`, `card`, `full`), debounce search 350 ms.

**Notifications.** Poll `GET /notifications?unread_only=true` every 60 seconds while the tab is visible. Click targets per INC-019.

**Dev-only tooling.** The Phase 2 style-guide route must be excluded from the production build.

## 9. Testing requirements

| Level | Tool | Must cover |
|---|---|---|
| Unit | pytest | Services: BR-01..BR-13, DT-01..DT-07, rating calculation |
| API | pytest + Flask client, real PostgreSQL `cbh_test` | All EP-01..EP-65: roles, ownership, errors, side effects |
| Security | pytest | Authorization matrix, CSRF, uploads, validation |
| Component | Vitest + Testing Library | Cards, forms, rating input, route guards, theme |
| End-to-end | Playwright (Chromium, Firefox, WebKit; 360, 768, 1280 px; both themes) | E2E-01..06 |
| Accessibility | `@axe-core/playwright` | Zero serious or critical on the pages in TC-UI-08, both themes |

Every test names the TC ID it implements. Exit criteria: `08_Testing/01_test_strategy.md` §4. Process checks TC-QA-01..07 are part of release.

## 10. Deployment summary

Follow `09_Deployment/01_deployment_and_environment.md`: Nginx (HTTPS, static build, `/api/v1` proxy, `/uploads`), Gunicorn under systemd (one worker with threads for now, INC-002), PostgreSQL with daily `pg_dump`, release procedure in §5 of that document. Hosting provider is undecided (D-08); the procedure is provider-neutral.

## 11. Phase gates

Phase order, dependencies and acceptance criteria are in `01_implementation_roadmap.md`. A phase is finished only when its **definition of done** (same file) is met. Do not start a phase before its dependencies are accepted, and never mark a phase done with failing or skipped tests.
