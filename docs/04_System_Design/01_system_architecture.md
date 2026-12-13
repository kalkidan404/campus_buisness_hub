# 15. System Architecture

## 15.1 Style

Three-tier web application: **React single-page app** → **Flask REST/JSON API** → **PostgreSQL**. In production the SPA's static build and the API are served from the **same origin** behind a reverse proxy (`/` → static files, `/api/` → Flask). Same-origin is what makes session cookies + CSRF straightforward (see stack review §2).

```mermaid
flowchart LR
  subgraph Client[Browser - mobile or desktop]
    SPA[React SPA<br/>React Router, Bootstrap 5 + design tokens]
  end
  subgraph Server[Linux server]
    RP[Reverse proxy - Nginx<br/>HTTPS, static files, /api proxy]
    API[Flask API - Gunicorn<br/>blueprints + services]
    FS[(Uploads directory)]
  end
  DB[(PostgreSQL)]
  SPA -- HTTPS JSON + cookies --> RP
  RP -- /api/v1 --> API
  RP -- /uploads static --> FS
  API --> DB
  API --> FS
```

## 15.2 Backend structure (proposed)

Flask application factory, one blueprint per module, thin route handlers, business logic in a service layer, SQLAlchemy models in one package.

```
backend/
  app/
    __init__.py          # create_app(), extensions, error handlers
    config.py            # Dev/Test/Prod config from env vars
    extensions.py        # db, migrate, login_manager, limiter
    models/              # SQLAlchemy models (see 06_Database_Design)
    schemas/             # request validation / response serialization
    services/            # business rules (booking_service, review_service, ...)
    blueprints/
      auth/  users/  businesses/  listings/  discovery/
      bookings/  reviews/  notifications/  admin/  owner/
    utils/               # decorators (roles_required), pagination, storage, images
  migrations/
  scripts/seed.py        # FR-ADM-05; registered as the Flask CLI command `flask seed`
  tests/
  wsgi.py
  requirements.txt
  .env.example
```

| Module | Blueprint(s) |
|---|---|
| A Authentication & Users | `auth`, `users` |
| B Business Registration & Management | `owner` (own business), `admin` (approval) |
| C Products & Services | `owner` (listings), `discovery` (public read) |
| D Discovery | `discovery` |
| E Booking | `bookings` (student), `owner` (owner side), `notifications` |
| F Reviews | `reviews`, `admin` (moderation) |
| G Administration | `admin` |

**Layer rules**
1. Route handlers: parse + validate input, call one service function, serialize result. No business rules.
2. Services: enforce BR-xx rules, own transactions, write notifications and activity-log rows.
3. Models: schema and constraints only.
4. Authorization via decorators: `@login_required`, `@roles_required('owner')`; ownership checked in services.

## 15.3 Frontend structure (proposed)

```
frontend/
  src/
    main.jsx  App.jsx  routes.jsx
    api/            # fetch wrapper (credentials, CSRF header, error mapping), per-module clients
    context/        # AuthContext, ThemeContext
    components/     # reusable UI (see 05_UI_UX_Design/03_component_specifications.md)
    pages/          # one folder per page P-01 .. P-23
    styles/         # tokens.css (from design/design_system), bootstrap overrides, global.css
    utils/
  index.html  vite.config.js  package.json
```

- Build tool: **Vite** (Create React App is deprecated).
- Routing: React Router. Route guards by role read from `AuthContext`.
- Server state: plain `fetch` wrapper + component state. No additional state library.
- Design tokens are CSS custom properties from `design/design_system/tokens.css`; components never hard-code colours (NFR-MNT-03).

## 15.4 Communication contract

- JSON over HTTPS, base path `/api/v1`. Full contract in `docs/07_API_Specification/01_api_specification.md`.
- Auth: session cookie (`HttpOnly`, `Secure`, `SameSite=Lax`) + `X-CSRF-Token` header on `POST/PUT/PATCH/DELETE`.
- Uniform error envelope: `{ "error": { "code": "...", "message": "...", "fields": { "email": "..." } } }`.
- Pagination envelope: `{ "items": [...], "page": 1, "per_page": 12, "total": 87 }`.
- Images: `multipart/form-data` upload; API returns URLs under `/uploads/...`.

## 15.5 Key sequence: booking request

```mermaid
sequenceDiagram
  actor S as Student
  participant UI as React SPA
  participant API as Flask API
  participant SV as booking_service
  participant DB as PostgreSQL
  S->>UI: Submit booking form
  UI->>API: POST /api/v1/bookings (cookie + CSRF)
  API->>API: login_required, roles_required student, validate body
  API->>SV: create_booking(student, payload)
  SV->>DB: load listing + business, check rules (DT-01)
  alt rule fails
    SV-->>API: DomainError(code)
    API-->>UI: 4xx error envelope
  else ok
    SV->>DB: INSERT booking(pending), INSERT notification(owner), INSERT activity_log
    SV-->>API: booking
    API-->>UI: 201 booking
  end
  UI-->>S: Confirmation + link to My Bookings
```

## 15.6 Key sequence: business approval

```mermaid
sequenceDiagram
  actor A as Admin
  participant UI as React SPA
  participant API as Flask API
  participant DB as PostgreSQL
  A->>UI: Click Approve
  UI->>API: POST /api/v1/admin/businesses/{id}/approve
  API->>API: roles_required admin
  API->>DB: BEGIN then SELECT business FOR UPDATE
  alt status is not pending
    API-->>UI: 409 INVALID_STATE
  else
    API->>DB: UPDATE status=approved, reviewed_by, reviewed_at
    API->>DB: INSERT notification(owner), INSERT activity_log, COMMIT
    API-->>UI: 200 business
  end
```

## 15.7 Cross-cutting concerns

| Concern | Approach |
|---|---|
| Transactions | One DB transaction per service call; rating aggregate updated in same transaction as the review change (NFR-REL-02) |
| Concurrency | `SELECT ... FOR UPDATE` on status transitions (business, booking) to prevent double-processing |
| Image processing | Validate magic bytes, re-encode with Pillow, generate `thumb` (320 px), `card` (640 px), `full` (1600 px max) WebP/JPEG |
| Time | Store UTC; "today" for booking date checks computed in Africa/Addis_Ababa |
| Logging | Structured server logs; never log passwords or CSRF tokens |
| Notifications | Rows in `notifications`; client polls `GET /notifications?unread_only=true` every 60 s while the tab is visible (no websockets in v1) |
| Search | `ILIKE` with `pg_trgm` GIN indexes on business name/description and listing name |
| Config | All via environment variables (NFR-PRT-03) |
