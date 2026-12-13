# 21a. Testing Strategy

## 1. Objectives
Show that every functional requirement (FR-*) and the verifiable non-functional requirements (NFR-*) are met, and that role and ownership rules cannot be bypassed.

## 2. Levels

| Level | Scope | Tools | Location |
|---|---|---|---|
| Unit | Service-layer rules (booking, review, status transitions, validation schemas, rating calc) | pytest | `backend/tests/unit/` |
| API / integration | Every endpoint EP-01..EP-65 (EP-65 is the health check) against a real PostgreSQL test DB: auth, roles, ownership, error codes, side effects | pytest + Flask test client | `backend/tests/api/` |
| Frontend component | Key components (C-01, 03, 05, 08, 10, 13, 15), route guards, theme toggle | Vitest + Testing Library | `frontend/src/**/__tests__/` |
| End-to-end | Critical journeys (E2E-01..06 below) on desktop and mobile viewports | Playwright (test-only dev dependency) ⚑ | `tests/e2e/` |
| Accessibility | Automated axe checks on key pages in both themes + manual keyboard pass | axe-core via Playwright | `tests/e2e/a11y/` |
| Security | Authorization matrix, CSRF, upload and validation negative tests | pytest + manual checklist | `backend/tests/security/` |
| Manual UAT | Visual identity review, content sanity, screen-reader spot check | Checklist | `docs/08_Testing/02_test_cases.md` §UAT |

`tests/` at the repo root holds end-to-end and cross-cutting tests. Unit/API tests live with the backend.

## 3. Environment and data
- Separate PostgreSQL database `cbh_test`, created fresh per run, migrations applied, `pg_trgm` enabled.
- Fixtures: 1 admin, 2 owners (A with approved business, B with pending business), 3 students, 6 categories, listings (product, bookable service, non-bookable service, unavailable service, archived).
- Time-dependent tests freeze "today" in Africa/Addis_Ababa.
- Uploads go to a temporary directory.

## 4. Entry and exit criteria
- **Entry:** migrations apply cleanly; seed script works.
- **Exit (release-ready):** all Must test cases pass; no open critical/high defects; backend service coverage ≥ 70% (NFR-MNT-04); axe reports zero serious/critical violations on listed pages in both themes; manual UAT checklist signed off.

## 5. Defect severity
Critical (data loss, auth bypass, crash on core flow) · High (core feature broken, no workaround) · Medium (feature degraded, workaround exists) · Low (cosmetic).

## 6. Priority
P1 = must pass for release; P2 = should pass; every TC below is P1 unless marked P2.

## 7. Non-functional verification

| NFR | Method |
|---|---|
| NFR-PERF-01 | Load script (locust or k6) at 50 concurrent users on marketplace and search; record p95 |
| NFR-PERF-02/03 | Lighthouse (mobile preset) on P-02; check card image sizes |
| NFR-SEC-* | Security test suite + checklist in test cases §SEC |
| NFR-USA-01 | Playwright viewports 360×740, 768×1024, 1280×800 |
| NFR-ACC-* | axe + keyboard checklist; contrast verified against `01_design_system.md` §2.5 |
| NFR-REL-01 | DB constraint tests that bypass the service layer |
| NFR-MNT-03 | Lint rule / grep: no hex colours outside `tokens.css` |
| NFR-PRT-01 | Playwright on Chromium, Firefox, WebKit |
| NFR-DAT-01/03 | API response-shape tests (student phone never in public payloads; reviewer display) |

## 8. End-to-end journeys

| ID | Journey |
|---|---|
| E2E-01 | Visitor browses, searches, filters, opens a profile and a listing without logging in |
| E2E-02 | Owner registers → admin approves → business appears publicly |
| E2E-03 | Owner adds a bookable service → student books → owner accepts → student sees accepted |
| E2E-04 | Student books → cancels while pending |
| E2E-05 | Student reviews → another student reports → admin upholds → review hidden, rating updated |
| E2E-06 | Theme toggle persists across reload; follows OS preference on first visit |
