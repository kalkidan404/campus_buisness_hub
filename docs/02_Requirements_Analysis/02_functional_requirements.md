# 8. Functional Requirements

Priority: **M** = Must (initial release), **S** = Should (initial release if time allows). No "Could" items are included. Every requirement is testable.

Role abbreviations: V Visitor · S Student · O Owner · A Admin.

## FR-AUTH — Authentication and User Management (Module A)

| ID | Requirement | Role | Pri |
|---|---|---|---|
| FR-AUTH-01 | The system shall allow a visitor to register a Student account with full name, email, password and optional phone. Email must be unique. | V | M |
| FR-AUTH-02 | The system shall allow a visitor to register a Business Owner account with the same fields as FR-AUTH-01 by selecting the Owner role. | V | M |
| FR-AUTH-03 | The system shall authenticate a user by email and password and start a session. | All | M |
| FR-AUTH-04 | The system shall allow a logged-in user to log out, ending the session. | All | M |
| FR-AUTH-05 | The system shall allow a logged-in user to view and update their full name, phone and Telegram handle. | S,O,A | M |
| FR-AUTH-06 | The system shall allow a logged-in user to change their password by supplying the current password and a valid new password. | S,O,A | M |
| FR-AUTH-07 | The system shall enforce role-based access control server-side on every protected endpoint (see permission matrix). | All | M |
| FR-AUTH-08 | The system shall prevent deactivated users from logging in and invalidate their active sessions on next request. | All | M |

## FR-BIZ — Business Registration and Management (Module B)

| ID | Requirement | Role | Pri |
|---|---|---|---|
| FR-BIZ-01 | The system shall allow an owner without a business to submit a registration: name, description, category, location description, at least one public contact (phone or Telegram), optional opening hours, optional logo and cover image. The business is created with status `pending`. | O | M |
| FR-BIZ-02 | The system shall let an admin list business registrations filterable by status and view full submission details. | A | M |
| FR-BIZ-03 | The system shall let an admin approve a `pending` business, setting status `approved`, recording reviewer and time, and notifying the owner. | A | M |
| FR-BIZ-04 | The system shall let an admin reject a `pending` business with a mandatory reason, setting status `rejected` and notifying the owner. | A | M |
| FR-BIZ-05 | The system shall let an owner view their business status and rejection reason, edit a rejected business and resubmit it (status returns to `pending`). | O | M |
| FR-BIZ-06 | The system shall let an owner edit their business profile fields at any time; changes apply immediately (D-02). | O | M |
| FR-BIZ-07 | The system shall let an owner upload, reorder and delete business gallery images (max 8) and replace logo and cover. | O | M |
| FR-BIZ-08 | The system shall let an owner publish and delete announcements (title, body) for their approved business. | O | M |
| FR-BIZ-09 | The system shall display a business publicly only when its status is `approved`. | All | M |
| FR-BIZ-10 | The system shall let an admin suspend an approved business (with reason) and reinstate a suspended business. Suspended businesses are hidden publicly and booking is blocked. | A | M |

## FR-PRD — Products and Services (Module C)

| ID | Requirement | Role | Pri |
|---|---|---|---|
| FR-PRD-01 | The system shall let an owner of an approved business create a listing of type `product` or `service` with name, description and optional price. | O | M |
| FR-PRD-02 | The system shall let an owner edit their listings. | O | M |
| FR-PRD-03 | The system shall let an owner archive (soft-delete) a listing. Archived listings are hidden publicly. Existing bookings are retained. | O | M |
| FR-PRD-04 | The system shall store price in Ethiopian Birr (ETB) as a non-negative decimal and allow a short price note (e.g., "per hour", "starting from"). Price may be empty for "contact for price". | O | M |
| FR-PRD-05 | The system shall let an owner upload up to 5 images per listing and delete them. | O | M |
| FR-PRD-06 | The system shall let an owner set a listing's availability to `available` or `unavailable`. | O | M |
| FR-PRD-07 | The system shall let an owner mark a **service** listing as accepting bookings. Products cannot accept bookings. | O | M |
| FR-PRD-08 | The system shall publicly display listing details (name, type, description, price, note, images, availability, booking flag) for approved businesses. | All | M |

## FR-DSC — Business Discovery (Module D)

| ID | Requirement | Role | Pri |
|---|---|---|---|
| FR-DSC-01 | The system shall provide a public marketplace page listing approved businesses as cards (cover/logo, name, category, rating, short description). | All | M |
| FR-DSC-02 | The system shall support keyword search over business name, business description and the names of the business's active listings. | All | M |
| FR-DSC-03 | The system shall support filtering by one active category. | All | M |
| FR-DSC-04 | The system shall provide a business profile page showing gallery, description, location, hours, contact, announcements, listings and reviews. | All | M |
| FR-DSC-05 | The system shall display the business's public contact information (phone and/or Telegram) on the profile. | All | M |
| FR-DSC-06 | The system shall support sorting (newest, highest rated, name A–Z) and pagination of marketplace results. | All | M |
| FR-DSC-07 | The system shall provide a landing page presenting the six categories, a search entry and recently approved/top-rated businesses. | All | M |

## FR-BKG — Booking Management (Module E)

| ID | Requirement | Role | Pri |
|---|---|---|---|
| FR-BKG-01 | The system shall let a student submit a booking request for a bookable service with preferred date (required) and additional details (optional, max 500 chars). Status starts `pending`. | S | M |
| FR-BKG-02 | The system shall reject a booking request if the listing is not a bookable service, is `unavailable` or archived, the business is not `approved`, the preferred date is in the past or more than 180 days ahead, or the student already has a `pending` booking for the same listing and date. | S | M |
| FR-BKG-03 | The system shall let a student view their bookings with status, listing, business, date and owner response. | S | M |
| FR-BKG-04 | The system shall let a student cancel their own booking only while it is `pending`, setting status `cancelled`. | S | M |
| FR-BKG-05 | The system shall let an owner view incoming bookings for their business, filterable by status. | O | M |
| FR-BKG-06 | The system shall let an owner accept a `pending` booking, setting status `accepted`. | O | M |
| FR-BKG-07 | The system shall let an owner decline a `pending` booking with an optional reason, setting status `declined`. | O | M |
| FR-BKG-08 | The system shall create in-app notifications for: booking submitted (to owner), accepted/declined (to student), cancelled (to owner), business approved/rejected/suspended/reinstated (to owner). | S,O | M |
| FR-BKG-09 | The system shall show the student's name and phone to the owner on the booking so the parties can coordinate. | O | M |

## FR-REV — Ratings and Reviews (Module F)

| ID | Requirement | Role | Pri |
|---|---|---|---|
| FR-REV-01 | The system shall let a logged-in student submit one review per business: rating 1–5 (required) and comment (optional, max 1000 chars). A second submission for the same business shall be rejected. | S | M |
| FR-REV-02 | The system shall let a student edit their own review's rating and comment. | S | M |
| FR-REV-03 | The system shall compute and store each business's average rating (one decimal) and count of visible reviews, updating on create, edit, hide and restore. | System | M |
| FR-REV-04 | The system shall let a student report a review (not their own) with a reason. One report per student per review. | S | M |
| FR-REV-05 | The system shall let an admin list reports by status and view the reported review. | A | M |
| FR-REV-06 | The system shall let an admin dismiss a report, or uphold it (hiding the review). The system shall also let an admin hide or restore any review directly. | A | M |
| FR-REV-07 | The system shall publicly display only `visible` reviews, with reviewer first name and last initial. | All | M |

## FR-ADM — Administration (Module G)

| ID | Requirement | Role | Pri |
|---|---|---|---|
| FR-ADM-01 | The system shall show an admin dashboard with counts: pending businesses, approved businesses, users by role, bookings by status, open review reports. | A | M |
| FR-ADM-02 | The system shall let an admin list/search users and activate or deactivate them (not themselves). | A | M |
| FR-ADM-03 | The system shall let an admin create, rename, reorder and deactivate categories. A category with businesses cannot be deleted; it can be deactivated (hidden from new registrations and filters, existing businesses retain it). | A | M |
| FR-ADM-04 | The system shall record key actions in an activity log (approvals, rejections, suspensions, user changes, category changes, review moderation) and let an admin view it. | A | M |
| FR-ADM-05 | The system shall provide a command-line seed script to create the initial admin account(s) and the six initial categories. | System | M |

## FR-UI — Interface

| ID | Requirement | Role | Pri |
|---|---|---|---|
| FR-UI-01 | The system shall provide a light/dark mode toggle whose choice persists in the browser. | All | M |
| FR-UI-02 | On first visit, the system shall follow the operating system's colour-scheme preference. | All | M |

## Counts

AUTH 8 · BIZ 10 · PRD 8 · DSC 7 · BKG 9 · REV 7 · ADM 5 · UI 2 = **56 functional requirements**.

## Audit notes: open items affecting this document

These items were found during the 2026-12-08 documentation audit. The text above is unchanged. Until the team decides, implement the **interim rule**. Full detail: `docs/10_Implementation_Handoff/audit/03_pending_decisions.md`.

- **INC-003 (FR-BKG-08):** notifications are defined only for students and owners, but the permission matrix and UC-15 also list administrators. *Interim:* generate no administrator notifications.
- **INC-005 (FR-BIZ-10, FR-BKG-06/07):** UC-22 says pending bookings on a suspended business cannot be accepted, but no rule or error is defined. *Interim:* reject accept/decline on a non-approved business with `403 BUSINESS_NOT_APPROVED`.
- **INC-007 (FR-AUTH-01, FR-BKG-09):** phone is optional at registration, yet owners are shown the student's phone. *Interim:* show the phone if present, otherwise "No phone provided".
- **INC-009 (FR-REV-06):** admins may hide or restore any review, but no endpoint lists reviews that have no report. *Interim:* implement only report-driven moderation plus EP-62/EP-63 on known review ids.
