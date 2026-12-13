# 11. Use-Case Specifications

Format per use case: Actor · Preconditions · Trigger · Main flow · Alternative/exception flows · Postconditions · Requirements. Messages and endpoints are defined in the API spec; pages in the UI spec (P-xx).

Actors: V Visitor, S Student, O Owner, A Admin.

---

## UC-01 Register Account
- **Actor:** V. **Pre:** not logged in. **Trigger:** opens Register (P-06).
- **Main:** 1) Enters full name, email, password, optional phone. 2) Chooses role Student or Business Owner. 3) System validates. 4) System creates user with hashed password and role. 5) System logs the user in and redirects (Student → Marketplace; Owner → Owner Dashboard).
- **Alt/Exc:** E1 email already registered → field error. E2 weak password → field error (NFR-SEC-02). E3 rate limit hit → 429 message.
- **Post:** user exists, `is_active = true`. **Reqs:** FR-AUTH-01, FR-AUTH-02.

## UC-02 Log In
- **Actor:** V. **Pre:** has account. **Trigger:** Login (P-05).
- **Main:** 1) Enters email and password. 2) System verifies. 3) Session started. 4) Redirect by role (Student → previous page/Marketplace; Owner → P-10; Admin → P-17).
- **Exc:** E1 invalid credentials → generic error (NFR-SEC-10). E2 account deactivated → "Account deactivated" message. E3 rate limit.
- **Post:** session active. **Reqs:** FR-AUTH-03, FR-AUTH-08.

## UC-03 Log Out
- **Actor:** S/O/A. **Main:** User selects Log out; system ends session and redirects to landing. **Reqs:** FR-AUTH-04.

## UC-04 Manage Account
- **Actor:** S/O/A. **Pre:** logged in. **Trigger:** Account Settings (P-07).
- **Main:** 1) Edits name, phone, Telegram handle and saves. 2) Optionally changes password with current + new password.
- **Exc:** E1 wrong current password. E2 new password invalid.
- **Post:** user updated. **Reqs:** FR-AUTH-05, FR-AUTH-06.

## UC-05 Browse and Search Marketplace
- **Actor:** V/S/O/A. **Trigger:** opens Landing (P-01) or Marketplace (P-02).
- **Main:** 1) System shows approved businesses (paginated). 2) User types keyword and/or picks a category and/or sort. 3) System returns matching approved businesses. 4) User opens a card.
- **Alt:** A1 no results → empty state with "clear filters". 
- **Post:** none. **Reqs:** FR-DSC-01, 02, 03, 06, 07.

## UC-06 View Business Profile
- **Actor:** V/S/O/A. **Pre:** business is `approved` (or viewer is the owning owner / admin previewing).
- **Main:** System shows gallery, description, location, hours, contacts (FR-DSC-05), announcements, listings with prices and availability, rating summary and visible reviews. User may open a listing (P-04).
- **Exc:** business not approved and viewer not entitled → 404 page.
- **Reqs:** FR-DSC-04, 05, FR-BIZ-09, FR-PRD-08, FR-REV-07.

## UC-07 Submit Business Registration
- **Actor:** O. **Pre:** logged in as owner with no business (D-01), or business `rejected`.
- **Main:** 1) Opens P-11. 2) Enters name, description, category (active only), location, hours, public contacts, optional logo/cover. 3) System validates; creates business `pending`; notifies admins (activity log; admin dashboard count). 4) Owner sees "Awaiting approval".
- **Alt:** A1 rejected business: owner sees reason, edits, resubmits → `pending`.
- **Exc:** E1 no contact provided. E2 invalid image. E3 owner already has a business → 409.
- **Post:** business `pending`, not public. **Reqs:** FR-BIZ-01, FR-BIZ-05.

## UC-08 Review Business Registration
- **Actor:** A. **Pre:** at least one `pending` business. **Trigger:** Approvals (P-18).
- **Main:** 1) Admin opens the pending list. 2) Opens a submission. 3a) **Approve:** status `approved`, reviewer/time recorded, owner notified, activity logged. 3b) **Reject:** enters mandatory reason; status `rejected`; owner notified; logged.
- **Exc:** E1 business no longer `pending` (concurrent action) → 409. E2 reject without reason → validation error.
- **Post:** business approved (public) or rejected. **Reqs:** FR-BIZ-02, 03, 04, FR-ADM-04.

## UC-09 Manage Business Profile
- **Actor:** O. **Pre:** owns a business.
- **Main:** Edit fields and gallery (add/reorder/delete images, max 8), replace logo/cover. Changes apply immediately (D-02).
- **Exc:** invalid image; gallery limit exceeded.
- **Reqs:** FR-BIZ-06, FR-BIZ-07.

## UC-10 Publish Announcement
- **Actor:** O. **Pre:** business `approved`. **Main:** Enters title and body; system publishes; shows on profile newest first. Owner may delete. **Reqs:** FR-BIZ-08.

## UC-11 Manage Listings
- **Actor:** O. **Pre:** business `approved`. **Trigger:** Owner Listings (P-12).
- **Main:** 1) Create listing (P-13): type, name, description, price (ETB, optional), price note, images (≤5), availability, and—if service—accepts bookings. 2) Edit later. 3) Toggle availability. 4) Archive.
- **Exc:** E1 product with `accepts_bookings=true` → rejected. E2 negative price → validation error.
- **Post:** listing visible publicly unless archived. **Reqs:** FR-PRD-01..07.

## UC-12 Submit Booking Request
- **Actor:** S. **Pre:** logged in; listing is bookable, available, business approved. **Trigger:** "Request booking" on a listing (P-09).
- **Main:** 1) Picks preferred date; adds optional details. 2) System validates (BR-05, D-19). 3) Creates booking `pending`. 4) Owner is notified. 5) Student sees confirmation and the booking in P-08.
- **Alt:** A1 visitor clicks "Request booking" → redirected to Login, then returned.
- **Exc:** E1 past date. E2 listing became unavailable. E3 duplicate pending booking.
- **Post:** booking `pending`. **Reqs:** FR-BKG-01, 02, 08, 09.

## UC-13 View My Bookings and Cancel
- **Actor:** S. **Main:** Student opens P-08, sees statuses and owner response (decline reason). For `pending` ones, selects Cancel and confirms → `cancelled`; owner notified. **Exc:** booking not pending → 409. **Reqs:** FR-BKG-03, 04, 08.

## UC-14 Respond to Booking
- **Actor:** O. **Pre:** incoming bookings. **Trigger:** Owner Bookings (P-14).
- **Main:** 1) Filters by status. 2) Opens a pending booking (sees student name, phone, date, details). 3a) Accept → `accepted`. 3b) Decline with optional reason → `declined`. 4) Student notified.
- **Exc:** booking already cancelled → 409.
- **Reqs:** FR-BKG-05, 06, 07, 08, 09.

## UC-15 Receive Notifications
- **Actor:** S/O/A. **Main:** System shows an unread count in the header; user opens P-16, marks one or all as read. Event types are listed in FR-BKG-08. **Reqs:** FR-BKG-08.

## UC-16 Submit or Edit Review
- **Actor:** S. **Pre:** logged in; business approved.
- **Main:** 1) Chooses rating 1–5, optional comment. 2) System stores review (unique per student/business), recalculates average. 3) Later, student edits rating/comment; average recalculated.
- **Exc:** E1 already reviewed → UI shows "Edit your review"; API returns 409 on duplicate create. E2 owner/admin attempts → 403.
- **Reqs:** FR-REV-01, 02, 03.

## UC-17 Report Review
- **Actor:** S. **Main:** Student selects Report on another user's review, chooses reason (spam, offensive, false_info, other) and optional details; system records an `open` report. **Exc:** own review; already reported → 409. **Reqs:** FR-REV-04.

## UC-18 Moderate Reviews
- **Actor:** A. **Trigger:** Review Moderation (P-21).
- **Main:** 1) Views open reports with review text. 2a) Dismiss → report `dismissed`. 2b) Uphold → report `upheld`, review `hidden`, rating recalculated. 3) Admin may also hide/restore any review directly. All logged.
- **Reqs:** FR-REV-05, 06, 03, FR-ADM-04.

## UC-19 Manage Users
- **Actor:** A. **Trigger:** Users (P-19). **Main:** Search/filter users; deactivate or reactivate (not self). Deactivated user's sessions are rejected. Logged. **Reqs:** FR-ADM-02, FR-AUTH-08.

## UC-20 Manage Categories
- **Actor:** A. **Trigger:** Categories (P-20). **Main:** Create, rename, reorder, deactivate/reactivate. **Exc:** duplicate name; deleting not offered for used categories (BR-11). **Reqs:** FR-ADM-03.

## UC-21 View Admin Dashboard and Activity
- **Actor:** A. **Main:** Dashboard (P-17) shows counts (FR-ADM-01); Activity Log (P-22) lists recent actions with actor, action, entity, time. **Reqs:** FR-ADM-01, 04.

## UC-22 Suspend or Reinstate Business
- **Actor:** A. **Main:** From a business detail, admin suspends (reason required) → hidden publicly, booking blocked, owner notified; later reinstates → `approved`. Pending bookings on a suspended business remain visible to owner but cannot be accepted until reinstated. **Reqs:** FR-BIZ-10.

## Audit notes: open items affecting this document

These items were found during the 2026-12-08 documentation audit. The text above is unchanged. Until the team decides, implement the **interim rule**. Full detail: `docs/10_Implementation_Handoff/audit/03_pending_decisions.md`.

- **INC-003 (UC-07, UC-15):** UC-07 says admins are "notified" through the activity log and dashboard count, while UC-15 lists the Administrator as an actor. *Interim:* no administrator notifications.
- **INC-004 (UC-01, UC-02):** after registering or logging in, an Owner goes to the Owner Dashboard (P-10). Decision tree 14.7 sends an owner without a business to the registration form. *Interim:* P-10, which shows a "Register your business" call to action.
- **INC-005 (UC-22):** the rule that pending bookings on a suspended business cannot be accepted has no counterpart in BR-06, DT-02 or the API. *Interim:* `403 BUSINESS_NOT_APPROVED`.
- **INC-007 (UC-12, UC-14):** see FR-BKG-09 note on missing student phone numbers.
