# 14. Decision Tables and Decision Trees

## 14.1 DT-01 Can a booking request be created? (FR-BKG-02, BR-05)

Conditions evaluated in this order; the first failing condition determines the error.

| # | Condition | Failure response |
|---|---|---|
| 1 | User is logged in | 401 `UNAUTHENTICATED` |
| 2 | User role is `student` | 403 `FORBIDDEN` |
| 3 | Listing exists, not archived | 404 `NOT_FOUND` |
| 4 | Listing is `service` with `accepts_bookings = true` | 422 `NOT_BOOKABLE` |
| 5 | Business status is `approved` | 404 `NOT_FOUND` (business not public) |
| 6 | Listing `availability_status = available` | 409 `LISTING_UNAVAILABLE` |
| 7 | `preferred_date` ≥ today and ≤ today + 180 days (Africa/Addis_Ababa) | 422 `VALIDATION_ERROR` (field `preferred_date`) |
| 8 | No existing `pending` booking by this student for same listing and date | 409 `DUPLICATE_BOOKING` |
| — | All true | 201, booking `pending` |

## 14.2 DT-02 Who may change a booking's status? (BR-06)

| Current status | Student (booking owner) | Business owner (of that business) | Admin |
|---|---|---|---|
| pending | cancel → `cancelled` | accept → `accepted`; decline → `declined` | none |
| accepted | none | none | none |
| declined | none | none | none |
| cancelled | none | none | none |

Any attempt not in the table → 409 `INVALID_STATE` (or 403 if wrong actor).

## 14.3 DT-03 Business visibility (BR-01, FR-BIZ-09)

| Business status | Public marketplace/profile | Owning owner | Admin | Booking allowed |
|---|:-:|:-:|:-:|:-:|
| pending | ✖ | ✔ | ✔ | ✖ |
| approved | ✔ | ✔ | ✔ | ✔ |
| rejected | ✖ | ✔ | ✔ | ✖ |
| suspended | ✖ | ✔ (read-only banner) | ✔ | ✖ |

## 14.4 DT-04 Review submission (FR-REV-01, BR-07)

| Logged in | Role student | Business approved | Already reviewed | Rating 1–5 | Outcome |
|:-:|:-:|:-:|:-:|:-:|---|
| N | – | – | – | – | 401 |
| Y | N | – | – | – | 403 |
| Y | Y | N | – | – | 404 |
| Y | Y | Y | Y | – | 409 `ALREADY_REVIEWED` (use edit) |
| Y | Y | Y | N | N | 422 |
| Y | Y | Y | N | Y | 201, review `visible`, average recalculated |

## 14.5 DT-05 Report handling (FR-REV-04, 06, BR-09, BR-10)

| Review is own | Already reported by this user | Admin decision | Result |
|:-:|:-:|---|---|
| Y | – | – | 403 `CANNOT_REPORT_OWN` |
| N | Y | – | 409 `ALREADY_REPORTED` |
| N | N | (submit) | Report `open` |
| – | – | Dismiss | Report `dismissed`; review unchanged |
| – | – | Uphold | Report `upheld`; review `hidden`; average recalculated |

## 14.6 DT-06 Listing creation (FR-PRD-01, 04, 07)

| Type | accepts_bookings | Price | Result |
|---|:-:|---|---|
| product | true | any | 422 (products cannot accept bookings) |
| product | false | empty or ≥ 0 | OK |
| service | true/false | empty or ≥ 0 | OK |
| any | any | < 0 | 422 |
| any | any | any, business not approved | 403 `BUSINESS_NOT_APPROVED` |

## 14.7 Decision tree: post-login redirect

```mermaid
flowchart TD
  a{Role} -- student --> b{Came from a protected action?}
  b -- Yes --> c[Return to that page]
  b -- No --> d[Marketplace]
  a -- owner --> e{Has business?}
  e -- No --> f[Business registration form]
  e -- Yes --> g[Owner dashboard]
  a -- admin --> h[Admin dashboard]
```

## 14.8 Decision tree: category deletion (BR-11)

```mermaid
flowchart TD
  a[Admin manages category] --> b{Action}
  b -- Rename/reorder --> ok[Allowed]
  b -- Deactivate --> ok2[Hidden from filters and new registrations; existing businesses keep it]
  b -- Delete --> c{Any business uses it?}
  c -- Yes --> no[Blocked: deactivate instead]
  c -- No --> del[Allowed]
```

## 14.9 DT-07 Login outcome (FR-AUTH-03, 08, NFR-SEC-10)

| Email exists | Password correct | is_active | Rate limited | Response |
|:-:|:-:|:-:|:-:|---|
| – | – | – | Y | 429 |
| N | – | – | N | 401 generic `INVALID_CREDENTIALS` |
| Y | N | – | N | 401 generic `INVALID_CREDENTIALS` |
| Y | Y | N | N | 403 `ACCOUNT_DEACTIVATED` |
| Y | Y | Y | N | 200, session started |

## Audit notes: open items affecting this document

These items were found during the 2026-12-08 documentation audit. The text above is unchanged. Until the team decides, implement the **interim rule**. Full detail: `docs/10_Implementation_Handoff/audit/03_pending_decisions.md`.

- **INC-004 (decision tree 14.7):** conflicts with UC-01, UC-02, workflow 13.9 and page P-10. The diagram has intentionally not been altered. *Interim:* an Owner always lands on P-10.
- **INC-005 (DT-02, DT-03):** neither table says what happens to pending bookings when a business is suspended. *Interim:* accept and decline return `403 BUSINESS_NOT_APPROVED`; student cancellation of a pending booking is still allowed.
