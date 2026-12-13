# Pending Decisions

These are the 16 open items from `02_inconsistency_register.md` that need a team decision. For each one: the options, the recommendation, the **interim rule** an implementer must follow until a decision is made, and what to update when decided.

**Rule for implementers:** follow the interim rule, do not invent a different behaviour, and do not ask again for each item. When the team decides, the "Update when decided" documents change and the interim rule is retired.

---

## INC-001 Registration rate limit
- **Options:** (a) 5/min/IP for register (security §22.1) · (b) 10/min/IP (NFR-SEC-08).
- **Recommended:** (a). It is more specific and stricter.
- **Interim rule:** login 10/min/IP, register 5/min/IP, booking create 20/hour/user, review create and report 20/hour/user.
- **Update when decided:** NFR-SEC-08 wording; security §22.1.

## INC-002 Gunicorn workers versus in-memory rate limiter
- **Options:** (a) one worker with threads for v1 · (b) several workers and a shared limiter store (Redis or memcached, which the stack review lists as "not used") · (c) several workers and accept limits about three times looser.
- **Recommended:** (a). Campus-scale traffic needs no more, and it keeps the baseline stack unchanged.
- **Interim rule:** `gunicorn -w 1 --threads 4 -b 127.0.0.1:8000 wsgi:app`.
- **Update when decided:** deployment §4 and §2; stack review #6.

## INC-003 Administrator notifications
- **Options:** (a) administrators have no notifications in v1 · (b) add events such as "business submitted" (new enum values, new tests).
- **Recommended:** (a). It matches FR-BKG-08 and the `notification_type` enum, and (b) adds a feature.
- **Interim rule:** generate no administrator notifications; `GET /notifications` returns an empty list for them.
- **Update when decided:** permission matrix row, UC-15 actors, diagram 12.1 (if (a)); FR-BKG-08, enum, tests (if (b)).

## INC-004 Where an Owner lands after login or registration
- **Options:** (a) always the Owner Dashboard P-10 · (b) the registration form P-11 when the owner has no business.
- **Recommended:** (a). UC-01, UC-02, workflow 13.9 and P-10 all agree.
- **Interim rule:** (a).
- **Update when decided:** decision tree 14.7 (diagram) if (a).

## INC-005 Pending bookings on a suspended business
- **Options:** (a) block accept and decline with `403 BUSINESS_NOT_APPROVED` (existing code) · (b) allow them · (c) auto-cancel pending bookings on suspension (new behaviour).
- **Recommended:** (a), plus add a sentence to BR-06, a row to DT-02 and DT-03, and a test case.
- **Interim rule:** (a). The student may still cancel a pending booking.
- **Update when decided:** BR-06, DT-02, DT-03, EP-35/36 error lists, test cases, RTM.

## INC-006 Business name uniqueness
- **Options:** (a) no constraint; admins reject duplicates during approval · (b) unique case-insensitive name among non-rejected businesses (partial unique index plus a 409 code such as `NAME_TAKEN`, data dictionary and test updates).
- **Recommended:** (a) for v1; it matches the schema and API as written.
- **Interim rule:** (a); do not enforce uniqueness.
- **Update when decided:** security §22.3 row; if (b), data dictionary, API errors, tests.

## INC-007 Student phone number for bookings
- **Options:** (a) keep optional; the owner sees "No phone provided" when absent · (b) require a phone number on the student's profile before a booking can be sent (the UI sends the student to P-07; EP-37 returns 422 on field `phone`) · (c) require phone at registration (changes FR-AUTH-01).
- **Recommended:** (b). It keeps registration light and guarantees the owner can reach the student.
- **Interim rule:** (a).
- **Update when decided:** FR-BKG-01/02 or FR-AUTH-01, DT-01, EP-37, P-09, tests.

## INC-008 Admin navigation on mobile
- **Options:** (a) four tabs plus "More" · (b) a hamburger sheet for admin pages.
- **Recommended:** (a).
- **Interim rule:** tabs Overview, Businesses, Users, Reviews, and a fifth "More" tab opening Categories and Activity.
- **Update when decided:** page specs shell; C-18.

## INC-009 Listing reviews independent of reports (admin)
- **Options:** (a) add read-only `GET /admin/reviews?status=&business_id=&page=` (this would become EP-66; it is *proposed only* and is not in the API spec) · (b) drop the "All hidden reviews" tab and direct hide/restore from the UI while keeping EP-62/63.
- **Recommended:** (a). FR-REV-06 requires admins to hide or restore any review; this is the missing read side.
- **Interim rule:** build the Open, Dismissed and Upheld report tabs; offer Restore on upheld reports; omit the "All hidden reviews" tab and the free-form hide control.
- **Update when decided:** API spec (new EP-66), P-21, roadmap Phase 7 and 8, tests, RTM.

## INC-010 Category business count on tiles
- **Options:** (a) add `business_count` (approved businesses only) to EP-08 · (b) remove the count from C-04.
- **Recommended:** (a).
- **Interim rule:** no count on tiles.
- **Update when decided:** EP-08 object shape or C-04.

## INC-011 Meaning of `sort=newest`
- **Options:** (a) `reviewed_at DESC` (approval time) · (b) `created_at DESC`.
- **Recommended:** (a), because the landing section is labelled "Newly approved".
- **Interim rule:** `reviewed_at DESC, id DESC`.
- **Update when decided:** EP-09 description.

## INC-012 Order of pending approvals
- **Recommended and interim:** `status=pending` is ordered by `submitted_at ASC`; every other status by `submitted_at DESC`.
- **Update when decided:** EP-47 description.

## INC-013 Two derived tones below 4.5:1
- **Findings:** light warning badge `#8A5A12` on `#E8D8B8` is 4.21:1; dark danger hover with Ivory text on `#B03234` is 4.49:1. The approved palettes are untouched.
- **Options:** (a) apply the patch below · (b) keep as is and accept the exception.
- **Recommended:** (a).
- **Patch (not yet applied, to keep `tokens.css` unchanged until approved):**

| File | Token | Current | Proposed | New contrast |
|---|---|---|---|---|
| `tokens.css` and `tokens.json` | `--color-warning-text` (light) | `#8A5A12` | `#7C4F0F` | 5.01:1 on `#E8D8B8`; 5.69:1 on Alabaster |
| `tokens.css` and `tokens.json` | `--color-danger-hover` (dark) | `#B03234` | `#A82E2F` | 4.86:1 with Ivory |

- **Interim rule:** use the current tokens; expect the Phase 9 axe scan to flag these two pairings and treat them as known.
- **Update when decided:** `tokens.css`, `tokens.json`, design system §2.3–2.5, NFR-ACC-01 note.

## INC-014 Deactivated owner's business
- **Recommended and interim:** no automatic effect. An administrator suspends the business if it should disappear.
- **Update when decided:** FR-ADM-02 or FR-BIZ-10.

## INC-015 Editing a hidden review
- **Recommended and interim:** a hidden review cannot be edited (EP-41 returns 404).
- **Update when decided:** FR-REV-02 note, EP-41, a test case.

## INC-016 Changing to an inactive category
- **Recommended and interim:** `PATCH /owner/business` rejects an inactive `category_id` unless it equals the current one (422, field `category_id`).
- **Update when decided:** EP-17 description, a test case.

---

## Summary table

| ID | Topic | Severity | Recommended | Needs your decision |
|---|---|---|---|---|
| INC-001 | Registration rate limit | Medium | 5/min/IP | Low-risk confirm |
| INC-002 | Workers vs limiter | Medium | 1 worker + threads | Confirm |
| INC-003 | Admin notifications | Medium | None in v1 | Confirm |
| INC-004 | Owner landing page | Low | P-10 | Confirm |
| INC-005 | Suspended-business bookings | **High** | 403 BUSINESS_NOT_APPROVED | **Yes** |
| INC-006 | Business name uniqueness | Medium | No constraint | Confirm |
| INC-007 | Student phone | Medium | Require before booking | **Yes** |
| INC-008 | Admin mobile nav | Low | 4 tabs + More | Confirm |
| INC-009 | Admin review listing | Medium | Add EP-66 | **Yes** (contract change) |
| INC-010 | Category counts | Low | Add `business_count` | Confirm (contract change) |
| INC-011 | `newest` sort | Low | `reviewed_at DESC` | Confirm |
| INC-012 | Pending order | Low | `submitted_at ASC` | Confirm |
| INC-013 | Token contrast | Medium | Apply patch | **Yes** (touches tokens) |
| INC-014 | Deactivated owner | Low | No effect | Confirm |
| INC-015 | Hidden review edit | Low | 404 | Confirm |
| INC-016 | Inactive category | Low | Reject | Confirm |
