# 4. Project Scope and Limitations

## 4.1 In scope (initial release)

- All seven modules A–G described in `01_project_overview.md`.
- Four roles: Visitor, Student, Business Owner, Administrator.
- Six initial categories, manageable by administrators.
- Light and dark themes using the approved palettes.
- Booking **requests** (not payments): preferred date, additional details, owner accept/decline, status tracking, cancellation of pending bookings.
- In-app notifications for booking and approval events.
- Responsive web (mobile first), English UI.
- Geographic focus: AAU 4 Kilo campus and its surrounding student business community.

## 4.2 Out of scope (initial release)

| Item | Note |
|---|---|
| Other campuses | Explicitly excluded by the brief. |
| Online payments / checkout / shopping cart | Products are displayed with prices; transactions happen directly between student and owner. |
| Delivery and logistics management | Not part of the brief. |
| Native mobile apps | Web only (responsive). |
| Real-time chat / messaging | Contact is via displayed phone/Telegram details. |
| Hourly time-slot scheduling | Booking uses a preferred **date** plus free-text details (see decision D-06). |
| Email / SMS / push notifications | In-app notifications only (see decision D-05). |
| Multi-language UI (e.g., Amharic) | User-entered content may contain Amharic; UI strings are English (decision D-09). |
| Verification of business identity or student status beyond admin review | Admin review is the only gate. |

## 4.3 Limitations and constraints

- Technology stack is a proposed baseline (React, Flask, PostgreSQL); issues are documented in `docs/04_System_Design/02_technology_stack_review.md`.
- No investigation statistics are available, so capacity and performance figures are proposals.
- Image storage and hosting provider are not decided (D-07, D-08).
- A student-run course project: assume small user base (hundreds to low thousands) at launch.

## 4.4 Scope-change rule

Any change to Section 4.1 or 4.2 must be identified for team approval before implementation. Implementers must not add or remove scope silently.
