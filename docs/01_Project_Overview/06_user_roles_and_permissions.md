# 6. User Roles and Permissions

## 6.1 Roles

| Role | Identifier | Authentication | How obtained |
|---|---|---|---|
| Visitor | *(none)* | Not logged in | Default |
| Student / Service User | `student` | Logged in | Public registration (FR-AUTH-01) |
| Business Owner | `owner` | Logged in | Public registration choosing Owner role (FR-AUTH-02) |
| Administrator | `admin` | Logged in | Seed script / CLI only. Never via public registration (FR-ADM-05) |

A user has exactly one role. An owner cannot also act as a student (e.g., cannot review businesses) — decision D-03.

## 6.2 Permission matrix

Legend: ✔ allowed · ✖ denied · (own) only for resources the user owns · (approved) only approved businesses.

| Capability | Visitor | Student | Owner | Admin |
|---|:-:|:-:|:-:|:-:|
| Browse / search / filter businesses (approved) | ✔ | ✔ | ✔ | ✔ |
| View business profile, listings, prices, images, contacts, reviews, announcements (approved) | ✔ | ✔ | ✔ | ✔ |
| View own non-approved business | ✖ | ✖ | ✔ (own) | ✔ |
| Register / log in | ✔ | — | — | — |
| Update own account, change password | ✖ | ✔ | ✔ | ✔ |
| Submit booking request | ✖ | ✔ | ✖ | ✖ |
| View own bookings / cancel own pending booking | ✖ | ✔ (own) | ✖ | ✖ |
| Submit one review per business; edit own review | ✖ | ✔ | ✖ | ✖ |
| Report a review | ✖ | ✔ | ✖ | ✖ |
| Submit business registration; edit/resubmit own business | ✖ | ✖ | ✔ (own) | ✖ |
| Manage own listings, prices, images, availability | ✖ | ✖ | ✔ (own) | ✖ |
| Publish own announcements | ✖ | ✖ | ✔ (own) | ✖ |
| View / accept / decline incoming bookings for own business | ✖ | ✖ | ✔ (own) | ✖ |
| Receive in-app notifications | ✖ | ✔ | ✔ | ✔ |
| Review, approve, reject business registrations | ✖ | ✖ | ✖ | ✔ |
| Suspend / reinstate businesses | ✖ | ✖ | ✖ | ✔ |
| Manage users (activate/deactivate) | ✖ | ✖ | ✖ | ✔ |
| Manage categories | ✖ | ✖ | ✖ | ✔ |
| Moderate reviews and reports | ✖ | ✖ | ✖ | ✔ |
| View dashboard and activity log | ✖ | ✖ | ✖ | ✔ |

## 6.3 Enforcement rules

1. Authorization is enforced **server-side** on every endpoint. Hiding a UI control is never sufficient (FR-AUTH-07).
2. Ownership checks: an owner can only read/modify rows whose `business_id` belongs to their business. Violations return `403` (or `404` to avoid leaking existence; the API spec states which).
3. Public endpoints return only businesses with `status = 'approved'`, listings not archived, reviews with `status = 'visible'`.
4. Deactivated users (`is_active = false`) cannot log in and existing sessions are rejected (FR-AUTH-08).
5. Admins cannot deactivate themselves (prevents lockout).

## Audit notes: open items affecting this document

These items were found during the 2026-12-08 documentation audit. The text above is unchanged. Until the team decides, implement the **interim rule**. Full detail: `docs/10_Implementation_Handoff/audit/03_pending_decisions.md`.

- **INC-003:** the row "Receive in-app notifications" shows Administrator as allowed, but no administrator notification event exists (FR-BKG-08, `notification_type` enum). *Interim:* administrators have no notification events; the bell may show an empty list.
- **INC-014:** deactivating a Business Owner account is not defined to affect that owner's business. *Interim:* no effect; an administrator uses suspension (FR-BIZ-10) to hide a business.
