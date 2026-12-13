# 24. Implementation Roadmap

Ordered phases. A phase starts only when its dependencies are accepted. Each phase ends with its acceptance criteria met and the listed tests passing. The design system and both themes are built **in Phase 2 and used from then on**; the visual identity is not a late polish step.

```mermaid
flowchart LR
  P0[Phase 0 Repo and tooling] --> P1[Phase 1 Backend foundation and data]
  P0 --> P2[Phase 2 Frontend foundation and design system]
  P1 --> P3[Phase 3 Auth and accounts]
  P2 --> P3
  P3 --> P4[Phase 4 Business registration and approval]
  P4 --> P5[Phase 5 Listings and discovery]
  P5 --> P6[Phase 6 Bookings and notifications]
  P5 --> P7[Phase 7 Reviews and moderation]
  P6 --> P8[Phase 8 Admin completion and activity]
  P7 --> P8
  P8 --> P9[Phase 9 Hardening, accessibility, performance]
  P9 --> P10[Phase 10 Deployment and acceptance]
```

## Phase 0 — Repository and tooling
**Depends on:** none.
**Tasks:** init Git; backend venv + `requirements.txt`; frontend Vite React app; ESLint/Prettier/Black/Flake8; pytest and Vitest configured; `.env.example` files; CI script running lint and tests (optional but recommended).
**Acceptance:** `flask run` serves `GET /api/v1/health` (EP-65); `npm run dev` renders a blank themed page; tests run (zero tests passing is fine); no secrets committed.

## Phase 1 — Backend foundation and data
**Depends on:** 0.
**Tasks:** app factory, config, extensions, error envelope and handlers, CSRF endpoint, all SQLAlchemy models and enums per data dictionary, first migration (with `pg_trgm`), indexes and constraints, seed script (admin + six categories, idempotent), storage interface + image processing utility, pagination and `roles_required` helpers.
**Acceptance:** `flask db upgrade` on empty DB creates schema matching the data dictionary; `flask seed` twice yields one admin and six categories; constraint tests TC-PRD-04, TC-REV-03 pass; TC-ADM-08, TC-MNT-01 pass; unhandled error returns the generic envelope (TC-SEC-05).

## Phase 2 — Frontend foundation and design system
**Depends on:** 0.
**Tasks:** import Bootstrap CSS then `tokens.css`; self-host or load fonts; theme provider with no-flash inline script, toggle, persistence, OS default; build shell (C-18: header, mobile nav, footer, skip link; the OwnerAdminNav part of C-18 is built in Phase 4); build components C-01..C-04, C-07, C-11, C-13..C-17, C-21, C-22 and styled primitives; API client (credentials, CSRF, error mapping); AuthContext; route guard component; page 404 (P-23). A temporary internal "style guide" route (dev-only) displays every component in both themes.
**Acceptance:** TC-UI-01, 02, 03, 04 pass; style guide shows all components with correct token colours in light and dark; contrast spot-checks match design system §2.5; keyboard focus visible everywhere; no horizontal scroll at 360 px.

## Phase 3 — Authentication and accounts (Module A)
**Depends on:** 1, 2.
**Tasks:** EP-01..07, rate limiting, Flask-Login setup, deactivation handling; pages P-05, P-06, P-07; redirect rules (decision tree 14.7); header account menu.
**Acceptance:** TC-AUTH-01..15, TC-UI-13 pass; E2E: register, login, logout, account update in both themes.

## Phase 4 — Business registration and approval (Module B)
**Depends on:** 3.
**Tasks:** EP-15..26 (except listings), admin EP-47..52, notifications table writing (service) and EP-43..45, activity-log writing; pages P-10, P-11, P-15, P-16, P-18 (approval part), P-17 (basic); admin nav and owner nav (C-18 OwnerAdminNav); `NotificationBell` and `NotificationItem` (C-20); `StatTile` (C-19) for the basic P-17.
**Acceptance:** TC-BIZ-01..15, TC-ADM-07 (business parts) pass; E2E-02 first half (owner registers → admin approves) works.

## Phase 5 — Listings and discovery (Modules C, D)
**Depends on:** 4.
**Tasks:** EP-08..14 and EP-27..33; pg_trgm search; pages P-01, P-02, P-03 (without reviews and booking), P-04, P-12, P-13; cards C-05, C-06, C-12; image gallery/lightbox; ratings display component (C-08 display variant).
**Acceptance:** TC-PRD-01..10, TC-DSC-01..08, TC-UI-06, 07 pass; E2E-01 passes; landing, marketplace and profile match page specs in both themes; images show fallback when missing.

## Phase 6 — Bookings and notifications (Module E)
**Depends on:** 5.
**Tasks:** EP-34..39 with DT-01/02 rules and row locking; booking modal P-09; pages P-08, P-14; BookingRow C-10; notification events per FR-BKG-08.
**Acceptance:** TC-BKG-01..17 and TC-DAT-01 pass (including concurrency); E2E-03, E2E-04 pass; owner sees student phone, no one else does.

## Phase 7 — Reviews and moderation (Module F)
**Depends on:** 5.
**Tasks:** EP-40..42, EP-59..63; rating aggregate service; review UI on P-03 (RatingInput C-08, ReviewItem C-09, report modal); page P-21.
**Acceptance:** TC-REV-01..15 pass; E2E-05 passes; rating average always equals recomputation from visible reviews (run `flask recompute-ratings` diff = none).

## Phase 8 — Administration completion (Module G)
**Depends on:** 6, 7.
**Tasks:** EP-46, 53..58, 64; pages P-17 (full), P-19, P-20, P-22; suspend/reinstate UI.
**Acceptance:** TC-ADM-01..09, TC-BIZ-13 pass; dashboard counts match DB.

## Phase 9 — Hardening, accessibility, performance
**Depends on:** 8.
**Tasks:** security headers; CSP; full authorization matrix test (TC-AUTH-13); axe fixes; keyboard pass; image sizes and lazy loading; query/index review; load test; empty/loading/error states audit; copy review.
**Acceptance:** TC-SEC-*, TC-UI-05..12, TC-UI-14, TC-PERF-*, TC-PRT-01, TC-QA-01..05 and TC-QA-07 pass; backend service coverage ≥ 70%; UAT visual checklist passes.

## Phase 10 — Deployment and acceptance
**Depends on:** 9.
**Tasks:** follow deployment doc on the chosen host (D-08); backups; smoke tests; update README with run instructions; final RTM check.
**Acceptance:** all Definition-of-Done items in `00_START_HERE.md` §3 met; TC-QA-06 (backup and restore drill) passes; app reachable over HTTPS; seed admin can log in; E2E-01..06 pass against the deployed instance.

## Dependency summary

| Phase | Needs | Delivers modules |
|---|---|---|
| 0 | — | tooling |
| 1 | 0 | data layer |
| 2 | 0 | design system, shell |
| 3 | 1, 2 | A |
| 4 | 3 | B |
| 5 | 4 | C, D |
| 6 | 5 | E |
| 7 | 5 | F |
| 8 | 6, 7 | G |
| 9 | 8 | quality |
| 10 | 9 | release |

Phases 6 and 7 are independent and may proceed in parallel.

## Definition of done

### Applies to every phase
A phase is done only when **all** of these are true:

1. Every task listed for the phase is implemented, and nothing outside the phase's scope was added.
2. Every test case named in the phase's acceptance line passes; none is skipped or marked expected-failure.
3. Code follows the layering rules in `04_implementation_guide.md` §6 and §8 (thin routes, rules in services, tokens only for colour).
4. Both themes (light and dark) work for every screen the phase delivers, at 360 px and 1280 px.
5. Keyboard operation and visible focus work for every new interactive element.
6. Linting and formatting pass (NFR-MNT-05).
7. Any new migration applies to an empty database and matches the data dictionary.
8. `.env.example` files are current; no secret is committed.
9. Behaviour that touches an open decision follows its interim rule (`audit/03_pending_decisions.md`), and the pull request names the INC ID.
10. The traceability matrix still resolves: each requirement implemented in the phase links to code and to a passing test.

### Phase-specific additions

| Phase | Done also requires |
|---|---|
| 0 | CI or a documented local command runs lint and tests; `GET /api/v1/health` returns 200 |
| 1 | Schema matches the data dictionary table by table; seed is idempotent; the error envelope is used by every handler |
| 2 | Style-guide route shows every component in both themes and is excluded from the production build; no hexadecimal colour outside `tokens.css` |
| 3 | A deactivated user cannot use an existing session; CSRF is enforced on login and register |
| 4 | An unapproved business is invisible to visitors on every endpoint that lists or returns businesses |
| 5 | Search returns correct results for Latin and Amharic text; pagination is capped at 50 |
| 6 | Concurrent accept and cancel on one booking leaves exactly one winner; student phone appears only in the owner's booking view |
| 7 | `flask recompute-ratings` reports no differences after any sequence of create, edit, hide and restore |
| 8 | Dashboard counts equal direct database counts; every administrator action writes one activity-log row |
| 9 | Axe reports zero serious or critical violations on the pages in TC-UI-08 in both themes; coverage ≥ 70%; INC-013 resolved or explicitly accepted |
| 10 | Deployed instance passes E2E-01..06; backup restore drill (TC-QA-06) succeeded; README run instructions verified on a clean checkout |
