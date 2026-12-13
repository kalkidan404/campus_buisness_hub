# 23. Deployment and Environment Configuration

Hosting provider is **undecided (D-08)**. This document is provider-neutral and describes a generic Linux deployment. Nothing here has been deployed.

## 1. Environments

| Environment | Purpose | Database | Notes |
|---|---|---|---|
| Local development | Day-to-day work | Local PostgreSQL 15+ (`cbh_dev`) | Vite dev server proxies `/api` and `/uploads` to Flask on :5000 so the app is same-origin |
| Test | Automated tests | `cbh_test`, recreated per run | CI or local |
| Production | Live | Managed or self-hosted PostgreSQL | HTTPS required |

## 2. Environment variables (backend)

Provide a committed `backend/.env.example` with these keys (no real values):

| Variable | Example | Description |
|---|---|---|
| `APP_ENV` | `development` / `production` / `testing` | Selects the config class. (`FLASK_ENV` was removed in Flask 2.3 and must not be relied on.) |
| `FLASK_APP` | `wsgi:app` | Lets the `flask` CLI (`run`, `db`, `seed`, `recompute-ratings`) locate the app |
| `SECRET_KEY` | long random string | Session signing (required in prod) |
| `DATABASE_URL` | `postgresql+psycopg://user:pass@localhost:5432/cbh_dev` | SQLAlchemy URL |
| `SESSION_COOKIE_SECURE` | `true` in prod | |
| `UPLOAD_DIR` | `/var/lib/cbh/uploads` | Image storage path (D-07) |
| `UPLOAD_URL_PREFIX` | `/uploads` | Public prefix |
| `MAX_UPLOAD_MB` | `5` | |
| `RATELIMIT_STORAGE_URI` | `memory://` | |
| `TIMEZONE` | `Africa/Addis_Ababa` | Business-date logic |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | | Used only by seed script |
| `LOG_LEVEL` | `INFO` | |

Frontend (`frontend/.env.example`): `VITE_API_BASE=/api/v1`.

## 3. Local setup (target commands for implementers)

```
# Database
createdb cbh_dev   # then: CREATE EXTENSION pg_trgm; (first migration also does this)

# Backend
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # edit values
flask db upgrade
flask seed                      # admin account + six categories (idempotent)
flask run --port 5000

# Frontend
cd frontend && npm install && npm run dev   # Vite on :5173, proxy to :5000
```

**Development uploads (INC-020).** The dev proxy forwards `/uploads` to Flask, so when `APP_ENV=development` the backend must serve `UPLOAD_DIR` at `UPLOAD_URL_PREFIX` (for example with `send_from_directory`). In production Nginx serves it directly.

## 4. Production topology (generic)

```mermaid
flowchart LR
  U[Browser] -->|HTTPS 443| N[Nginx]
  N -->|/ static build| S[frontend/dist]
  N -->|/api/v1| G[Gunicorn - Flask]
  N -->|/uploads| F[(Uploads dir)]
  G --> P[(PostgreSQL)]
  G --> F
```

- Nginx: TLS termination (Let's Encrypt), HSTS, gzip/brotli, long cache headers for hashed assets, SPA fallback (`try_files $uri /index.html`), `client_max_body_size 6m`, security headers (§22.5).
- Gunicorn: `gunicorn -w 3 -b 127.0.0.1:8000 wsgi:app`, run under systemd.
  > ⚠ **Open INC-002:** with `RATELIMIT_STORAGE_URI=memory://` every worker keeps its own counters, so 3 workers allow roughly 3× the documented limits. The stack review accepts in-memory storage only for a single process. *Interim:* run `gunicorn -w 1 --threads 4 -b 127.0.0.1:8000 wsgi:app` until the team decides between one worker and a shared limiter store.
- Uploads directory outside the code tree, writable by the app user only; backed up with the DB.

## 5. Release procedure

1. Merge to `main` after tests pass.
2. `git pull` on server; `pip install -r requirements.txt`; `flask db upgrade`.
3. `npm ci && npm run build`; publish `dist/`.
4. Restart Gunicorn; smoke-test: landing loads, login works, `GET /api/v1/categories` returns six.
5. Rollback: previous Git tag + `flask db downgrade` if the migration is reversible; restore DB backup otherwise.

## 6. Backups and monitoring
Daily `pg_dump` (retain 7 days) and uploads sync (NFR-REL-04, proposal). Gunicorn/Nginx logs rotated. A `GET /api/v1/health` endpoint returning `{status:"ok"}` is allowed for uptime checks (infrastructure endpoint, not a business feature).

## 7. Git workflow
`main` (stable) and short-lived feature branches `feature/<module>-<topic>`; pull requests with passing tests; conventional commit messages. No secrets or uploads in Git (`.gitignore`).

## 8. Open deployment decisions
Hosting provider and domain (D-08); image storage service if the host has ephemeral disks (D-07); email service for future password reset (D-12).
