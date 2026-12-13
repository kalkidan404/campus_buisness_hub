# 9. Non-Functional Requirements

No quantitative target below is derived from investigation data. All numbers are **engineering proposals** appropriate to a small campus deployment and need team confirmation.

## Performance (NFR-PERF)

| ID | Requirement | Measure |
|---|---|---|
| NFR-PERF-01 | Marketplace and search API responses under normal load. | p95 ≤ 500 ms server time at 50 concurrent users |
| NFR-PERF-02 | Initial page load on a mid-range phone over a 4G-class connection. | Largest Contentful Paint ≤ 3 s on the marketplace page |
| NFR-PERF-03 | Images are resized server-side (thumbnail, card, full) and lazy-loaded. | Card image ≤ 150 KB |
| NFR-PERF-04 | List endpoints are paginated. | Default 12, max 50 per page |

## Security (NFR-SEC)

| ID | Requirement |
|---|---|
| NFR-SEC-01 | Passwords hashed with a salted adaptive algorithm (werkzeug `scrypt` or `pbkdf2:sha256`≥600k iterations). Never stored or logged in plain text. |
| NFR-SEC-02 | Password policy: minimum 8 characters, at least one letter and one number. |
| NFR-SEC-03 | All traffic over HTTPS in production; cookies `Secure`, `HttpOnly`, `SameSite=Lax`. |
| NFR-SEC-04 | CSRF protection on all state-changing requests (see stack review §3). |
| NFR-SEC-05 | Server-side validation of every input; parameterized queries only (SQLAlchemy). |
| NFR-SEC-06 | Output encoding: user text is rendered as text, never as HTML (React default); no `dangerouslySetInnerHTML` for user content. |
| NFR-SEC-07 | File uploads limited by type (JPEG, PNG, WebP), size (≤ 5 MB), re-encoded server-side, random filenames. |
| NFR-SEC-08 | Rate limiting on login and registration (proposal: 10 attempts/min/IP) and on review/report/booking submission. |
| NFR-SEC-09 | Authorization checks on every protected route; ownership verified on every owner resource. |
| NFR-SEC-10 | Login errors do not reveal whether an email exists. |
| NFR-SEC-11 | Secrets only in environment variables; `.env` never committed. |

## Usability (NFR-USA)

| ID | Requirement |
|---|---|
| NFR-USA-01 | Mobile-first responsive layout from 360 px width up to desktop. |
| NFR-USA-02 | A visitor can reach a business profile from the landing page in ≤ 3 interactions. |
| NFR-USA-03 | Forms show inline, specific validation messages and preserve entered data on error. |
| NFR-USA-04 | Every list has empty, loading and error states. |
| NFR-USA-05 | Visual identity follows `docs/05_UI_UX_Design/` exactly, including both themes. |

## Accessibility (NFR-ACC)

| ID | Requirement |
|---|---|
| NFR-ACC-01 | Target WCAG 2.1 AA. Body text contrast ≥ 4.5:1, large text and UI components ≥ 3:1 (token pairings in design system are pre-checked). |
| NFR-ACC-02 | Full keyboard operability with visible focus indicators. |
| NFR-ACC-03 | Semantic HTML landmarks, labelled form controls, alt text for images. |
| NFR-ACC-04 | Colour is never the only carrier of meaning (status badges include text). |
| NFR-ACC-05 | Respect `prefers-reduced-motion`. |
| NFR-ACC-06 | Touch targets ≥ 44×44 px on mobile. |

## Reliability and data integrity (NFR-REL)

| ID | Requirement |
|---|---|
| NFR-REL-01 | Database constraints (FK, unique, check) enforce core rules, including one review per student per business and `accepts_bookings` only for services. |
| NFR-REL-02 | Multi-step writes (e.g., review + rating aggregate) occur in one transaction. |
| NFR-REL-03 | Consistent JSON error envelope; no stack traces to clients. |
| NFR-REL-04 | Daily database backup in production (proposal; hosting-dependent, D-08). |

## Maintainability (NFR-MNT)

| ID | Requirement |
|---|---|
| NFR-MNT-01 | Backend uses Flask blueprints per module (A–G) with service layer separate from route handlers. |
| NFR-MNT-02 | All schema changes via Flask-Migrate migrations. |
| NFR-MNT-03 | Design tokens are the single source of colour/spacing/typography; no hard-coded hex values in components. |
| NFR-MNT-04 | Backend test coverage proposal ≥ 70% for services. |
| NFR-MNT-05 | Linting/formatting: Flake8/Black (Python), ESLint/Prettier (JS). |

## Portability and compatibility (NFR-PRT)

| ID | Requirement |
|---|---|
| NFR-PRT-01 | Supports the latest two versions of Chrome, Edge, Firefox, Safari and Chrome for Android / Safari iOS. |
| NFR-PRT-02 | Runs on Python 3.11+, Node 20 LTS+, PostgreSQL 15+. |
| NFR-PRT-03 | Configuration only via environment variables. |

## Data and privacy (NFR-DAT)

| ID | Requirement |
|---|---|
| NFR-DAT-01 | Student phone numbers are visible only to the owner of a business they booked with, and to admins. |
| NFR-DAT-02 | Business public contacts are shown only because the owner supplied them for that purpose. |
| NFR-DAT-03 | Public reviews show first name and last initial only. |
| NFR-DAT-04 | Timestamps stored in UTC; displayed in Africa/Addis_Ababa (EAT, UTC+3). |

## Counts

PERF 4 · SEC 11 · USA 5 · ACC 6 · REL 4 · MNT 5 · PRT 3 · DAT 4 = **42 non-functional requirements**.

## Audit notes: open items affecting this document

These items were found during the 2026-12-08 documentation audit. The text above is unchanged. Until the team decides, implement the **interim rule**. Full detail: `docs/10_Implementation_Handoff/audit/03_pending_decisions.md`.

- **INC-001 (NFR-SEC-08):** states 10 attempts/min/IP for login **and registration**, while security §22.1 sets registration at 5/min/IP. *Interim:* use the §22.1 values (login 10/min/IP, register 5/min/IP).
- **INC-013 (NFR-ACC-01):** the statement that design-system token pairings are pre-checked does not hold for two derived status tones (see `docs/05_UI_UX_Design/01_design_system.md` §2.5).
