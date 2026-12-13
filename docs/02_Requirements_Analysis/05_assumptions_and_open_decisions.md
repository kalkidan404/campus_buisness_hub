# Assumptions and Unresolved Decisions

**How to read this file.** "Assumed" items are decisions this package made so implementation is not blocked; they are consistent across all documents and should be confirmed by the team. "Open" items are genuinely unknown. Implementers must follow the assumed behaviour unless the team changes it.

| ID | Type | Topic | Position taken in this package | Needs |
|---|---|---|---|---|
| D-01 | Assumed | Businesses per owner | Exactly one business per owner (`businesses.owner_id` unique). | Team confirmation |
| D-02 | Assumed | Edits after approval | Profile edits go live immediately without re-approval; admin may suspend. | Team confirmation |
| D-03 | Assumed | Role exclusivity | One role per user. Owners cannot book or review. | Team confirmation |
| D-04 | Assumed | Review eligibility | Any logged-in student may review any approved business (no booking required). | Team confirmation |
| D-05 | Assumed | Notifications | In-app only (bell + notifications page). No email/SMS/push. | Team confirmation |
| D-06 | Assumed | Booking time model | Preferred date + free-text details. No hourly slot scheduling or conflict detection. | Team confirmation |
| D-07 | Assumed | Image storage | Local filesystem directory served by the backend in v1; storage accessed through an interface so S3-compatible storage can replace it. | Hosting decision |
| D-08 | Open | Hosting provider | Not decided. `docs/09_Deployment/` is provider-neutral and gives a generic Linux + reverse proxy recipe. | Team |
| D-09 | Assumed | UI language | English UI. User-entered content may be in any script (Amharic supported via UTF-8 and font fallback). | Team confirmation |
| D-10 | Open | University policy | Unknown whether AAU rules govern student commercial activity or require permission for this platform. | Team |
| D-11 | Open | Platform administrators | Unknown who will administer. Initial admins created via seed script. | Team |
| D-12 | Open | Email verification and password reset | Not included in scope because no email service is decided. Password reset is a known gap; admin can deactivate/reactivate but cannot reset passwords in v1. | Team (recommend adding after D-08) |
| D-13 | Assumed | Booking "completed" state | Not modelled. Terminal states are accepted/declined/cancelled. | Team confirmation |
| D-14 | Assumed | Auth mechanism | Flask-Login server-side session cookies + CSRF token, served same-origin via reverse proxy (see stack review). | Team confirmation |
| D-15 | Assumed | Contact privacy | Owner chooses which public contact(s) to show; at least one required. | Team confirmation |
| D-16 | Open | Student verification | Registration is open to any email address. Whether to require an AAU email domain is undecided. | Team |
| D-17 | Assumed | Currency | All prices in ETB; no multi-currency. | Team confirmation |
| D-18 | Assumed | Map / geolocation | Location is free-text (e.g., block, gate, landmark). No map integration in v1. | Team confirmation |
| D-19 | Assumed | Booking duplicates | A student may not hold two `pending` bookings for the same listing and date. | Team confirmation |
| D-20 | Assumed | Image limits | Business gallery ≤ 8, listing images ≤ 5, each ≤ 5 MB. | Team confirmation |
| D-21 | Assumed | Typefaces and icons | Cormorant Garamond (display) + DM Sans (body) + Bootstrap Icons, chosen to realise the approved identity. Palettes are approved; fonts are a proposal. | Team confirmation |

## Scope-change items flagged for approval

None of the above changes scope stated in the brief. Items D-12 (password reset) and D-16 (AAU email) are the most likely to be raised as scope additions; they are **not** included.

## Technical issues found in the proposed stack

Documented, not silently changed: see `docs/04_System_Design/02_technology_stack_review.md`.
