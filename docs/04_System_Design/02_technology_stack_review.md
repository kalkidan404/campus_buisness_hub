# Technology Stack Review

The proposed baseline is **kept**. Nothing below silently replaces it. Each item is either an issue with a recommendation, or a supporting library/tool required to satisfy a stated requirement. Items marked ⚑ need team approval.

## 1. Baseline confirmed

React (JavaScript) · HTML/CSS · Bootstrap 5 · Flask · REST · PostgreSQL · Flask-SQLAlchemy · Flask-Migrate · Flask-Login · Git/GitHub.

## 2. Issues and recommendations

| # | Issue | Why it matters | Recommendation |
|---|---|---|---|
| 1 | **Flask-Login is session-cookie based; the React SPA is a separate app.** Cross-origin cookies need CORS with credentials, `SameSite=None; Secure`, and are fragile in dev and on mobile browsers. | Auth failures that look random; CSRF exposure. | Keep Flask-Login. Serve SPA and API **same-origin** (reverse proxy in prod; Vite dev-server `proxy` for `/api` in dev). Use `SameSite=Lax` cookies plus a CSRF token header (NFR-SEC-04). Alternative (JWT) was considered and rejected: more code for token storage/refresh, no benefit at this scale. (D-14) |
| 2 | **CSRF** is not provided by Flask-Login. | State-changing requests with cookies are CSRF-prone. | `GET /api/v1/auth/csrf` returns a token; SPA sends it in `X-CSRF-Token`. Validate server-side (Flask-WTF `CSRFProtect` configured for header tokens, or `itsdangerous`-based equivalent). ⚑ |
| 3 | **Bootstrap 5's default look conflicts with the approved premium identity** and with "avoid generic templates". | Default buttons/cards/navbars look generic. | Keep Bootstrap for grid, reboot, forms and utilities only. Override with the design tokens via CSS variables (Bootstrap 5.3 exposes `--bs-*` variables and `data-bs-theme`). Build bespoke components (cards, hero, rating, badges). Use **React-Bootstrap** for accessible primitives (modal, dropdown, tabs, toast). Do **not** ship Bootstrap's default blue palette anywhere. |
| 4 | **React SPA is weak for SEO and link previews.** | Public marketplace pages are less discoverable by search engines. | Acceptable for the course scope (audience arrives via Telegram links). Set `<title>`/meta per route client-side. Server-side rendering is out of scope. |
| 5 | **Image uploads need processing** (resize, re-encode, validate). | NFR-PERF-03, NFR-SEC-07. | Add **Pillow** ⚑ (supporting library). Store originals never; store derived sizes only. |
| 6 | **Rate limiting** is not part of Flask by default. | NFR-SEC-08. | Add **Flask-Limiter** ⚑. In-memory storage acceptable for a single process; use Redis only if multi-process (not required by this package). |
| 7 | **Input validation** needs a consistent mechanism. | NFR-SEC-05. | Add **marshmallow** ⚑ for request schemas and response serialization. |
| 8 | **Search** with a naive `LIKE '%q%'` degrades as data grows. | NFR-PERF-01. | Use PostgreSQL `ILIKE` with `pg_trgm` GIN indexes (extension `pg_trgm`). No external search engine. |
| 9 | **Frontend build tooling is not named** in the baseline. | React needs a bundler; CRA is deprecated. | Use **Vite** ⚑. |
| 10 | **Local file storage for images** does not survive ephemeral hosts or multiple servers. | D-07, D-08 | Keep storage behind a `storage` interface (`save`, `delete`, `url`). v1 = local directory; replace with S3-compatible later without touching callers. |
| 11 | **JavaScript (not TypeScript)** reduces compile-time safety. | Maintainability | Keep JavaScript as specified. Use ESLint + PropTypes (or JSDoc) on shared components. |
| 12 | **Flask dev server is not production-grade.** | Deployment | Run Gunicorn behind Nginx in production. |
| 13 | **Bootstrap 5 JS bundle is not needed** if React-Bootstrap is used. | Bundle size | Import only Bootstrap CSS (Sass or CSS) + React-Bootstrap; do not load `bootstrap.bundle.js`. |
| 14 | **Fonts** (display + body) add network weight. | NFR-PERF-02 | Self-host or Google Fonts with `display=swap`, limited weights (see design system §3). |

## 3. Supporting libraries (summary)

| Layer | Library | Reason |
|---|---|---|
| Backend | Flask, Flask-SQLAlchemy, Flask-Migrate, Flask-Login | Baseline |
| Backend | psycopg 3 (`psycopg[binary]`) | PostgreSQL driver. Matches the `postgresql+psycopg://` URL in the deployment document; psycopg2 would need `postgresql+psycopg2://` (INC-022) |
| Backend | marshmallow ⚑ | Validation/serialization |
| Backend | Flask-Limiter ⚑ | Rate limiting |
| Backend | Flask-WTF (CSRF only) ⚑ | CSRF |
| Backend | Pillow ⚑ | Image processing |
| Backend | gunicorn | Production WSGI |
| Backend | pytest, pytest-cov | Testing |
| Frontend | react, react-dom, react-router-dom | Baseline + routing |
| Frontend | bootstrap (CSS), react-bootstrap | Baseline |
| Frontend | vite ⚑ | Build |
| Frontend | vitest, @testing-library/react | Testing |
| Frontend | bootstrap-icons | Icon set required by the design system |
| Frontend | Cormorant Garamond and DM Sans (Google Fonts or self-hosted) | Design-system typography (D-21) |
| Test only | Playwright ⚑, `@axe-core/playwright` | End-to-end, cross-browser and accessibility tests (`docs/08_Testing/01_test_strategy.md`) |
| Test only | k6 or locust | Load test for NFR-PERF-01 |
| Tooling | Black, Flake8, ESLint, Prettier | Linting and formatting (NFR-MNT-05) |

Not used (deliberately): Redux, TypeScript, GraphQL, WebSockets, Elasticsearch, Redis, Celery, any payment SDK.
