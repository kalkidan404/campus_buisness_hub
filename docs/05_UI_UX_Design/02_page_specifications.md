# 20a. Page Specifications

Every page uses tokens from `01_design_system.md` in both themes. Components (C-xx) are defined in `03_component_specifications.md`. Mobile layout is the baseline; "Desktop" notes what changes at ≥ 992 px.

## Route map

| ID | Page | Route | Access | Use cases |
|---|---|---|---|---|
| P-01 | Landing | `/` | Public | UC-05 |
| P-02 | Marketplace | `/businesses` | Public | UC-05 |
| P-03 | Business profile | `/businesses/:id` | Public (approved) / owner / admin | UC-06, 16, 17 |
| P-04 | Listing detail | `/listings/:id` | Public | UC-06 |
| P-05 | Login | `/login` | Visitor | UC-02 |
| P-06 | Register | `/register` | Visitor | UC-01 |
| P-07 | Account settings | `/account` | Any logged in | UC-04 |
| P-08 | My bookings | `/my/bookings` | Student | UC-13 |
| P-09 | Booking request (modal on P-03/P-04; no own route) | n/a | Student | UC-12 |
| P-10 | Owner dashboard | `/owner` | Owner | UC-09, 10 |
| P-11 | Business registration / edit | `/owner/business` | Owner | UC-07, 09 |
| P-12 | Owner listings | `/owner/listings` | Owner | UC-11 |
| P-13 | Listing form | `/owner/listings/new`, `/owner/listings/:id` | Owner | UC-11 |
| P-14 | Owner bookings | `/owner/bookings` | Owner | UC-14 |
| P-15 | Owner announcements | `/owner/announcements` | Owner | UC-10 |
| P-16 | Notifications | `/notifications` | Any logged in | UC-15 |
| P-17 | Admin dashboard | `/admin` | Admin | UC-21 |
| P-18 | Admin approvals / businesses | `/admin/businesses` and `/admin/businesses/:id` | Admin | UC-08, 22 |
| P-19 | Admin users | `/admin/users` | Admin | UC-19 |
| P-20 | Admin categories | `/admin/categories` | Admin | UC-20 |
| P-21 | Review moderation | `/admin/reviews` | Admin | UC-18 |
| P-22 | Activity log | `/admin/activity` | Admin | UC-21 |
| P-23 | Not found / forbidden | `*` | Any | n/a |

**Route guards:** unauthenticated access to a protected route → `/login?next=<path>`; wrong role → P-23 "not available" page. After login, honour `next`.

## Global shell (all pages)

- **Header** (sticky, 64 px, `--color-bg`, 1 px bottom border): wordmark "Campus Business Hub" in Display serif at left; desktop nav (Marketplace, role-specific links); right: search icon (opens search overlay on mobile), theme toggle, notification bell with unread count badge (logged in), account menu or Login/Register buttons.
- **Mobile nav:** hamburger opens a full-height sheet with the same links (focus trapped). Owner and admin sections use a **bottom tab bar** on mobile (max 5 items) and a **left rail** (248 px) on desktop; a visitor/student never sees these.
- **Footer:** quiet, one row on desktop: wordmark, "AAU 4 Kilo student businesses", links (Marketplace, Register your business, Login). No newsletter, no social clutter.
- **Toasts** bottom-centre (mobile) / bottom-right (desktop).

## P-01 Landing
Goal: invite browsing within 3 interactions (NFR-USA-02).
1. **Hero:** eyebrow "AAU 4 KILO"; H1 (Hero) "Every student business on campus, in one place."; sub-line (body, muted); large search field (C-03) + "Browse all" link. Background `--color-bg` with a single large Oatmeal/Umber-tinted image band optional; no gradients.
2. **Categories:** six category tiles (name + small icon) in a horizontal scroll (mobile) / 3×2 grid (desktop). Tap → `/businesses?category_id=`.
3. **Featured businesses:** "Top rated" (up to 8 via EP-09 `sort=rating`) as business cards; "Newly approved" (up to 4, `sort=newest`).
4. **How it works:** three numbered steps (Browse · Book or contact · Review) in Display serif numerals.
5. **Owner call-to-action band** (inverse surface): "Run a business on campus? List it." → Register as owner.
States: loading skeletons for sections; if no businesses yet, show friendly empty state and the owner CTA.

## P-02 Marketplace
- Page header: H1 "Marketplace", result count.
- **Controls:** search field (C-03), category chips (C-04) horizontally scrollable, sort select. On mobile, chips + sort sit in a single sticky row under the header.
- **Grid** of business cards (C-05), pagination (C-14) at bottom, 12 per page.
- URL reflects state (`?q=&category_id=&sort=&page=`).
- States: loading (8 skeleton cards), empty ("No businesses match. Clear filters."), error (retry).

## P-03 Business profile (the hero page of the product)
Top to bottom:
1. **Cover image** (21:9 / 16:9) with logo circle overlapping bottom edge.
2. **Identity block:** eyebrow category; H1 business name (Display); rating summary (★ 4.6 · 12 reviews, anchors to reviews); location line with pin icon; opening hours line.
3. **Contact actions:** primary button "Call" (`tel:`) if phone; secondary "Telegram" (`https://t.me/handle`) if handle. Always visible; sticky bottom bar on mobile.
4. **About:** description (max 68ch).
5. **Gallery:** horizontal scroll (mobile) / mosaic (desktop), click opens lightbox (C-12).
6. **Announcements:** up to 3 newest as quiet note cards ("Update · 2 days ago").
7. **Products and services:** tab switcher (All / Services / Products). Listing cards (C-06). Unavailable listings greyed with badge.
8. **Reviews:** summary (average, distribution bars in single accent colour), "Write a review" (student) or "Edit your review", list of reviews (C-09), Report action on others' reviews. Pagination.
- Visitor clicking "Write a review" → login with `next`. Owners/admins don't see review controls.
- Owner viewing own non-approved business sees a status banner (pending/rejected/suspended) with reason.
- Not approved + not entitled → P-23.

## P-04 Listing detail
Gallery (4:3) + name (H1), type eyebrow ("SERVICE"), price (C-07), price note, availability badge, description, business mini-card (links to P-03).
- Bookable & available: primary button "Request booking" opens booking modal (C-11, P-09). Visitor → login. Owner → button hidden.
- Not bookable: shows contact buttons instead.
- Unavailable: button disabled with text "Currently unavailable".

## P-05 Login / P-06 Register
Centered narrow card (max 440 px) on `--color-bg` with the wordmark above. Fields per UC-01/02; register has a role segmented control (C-13) "I'm a student" / "I own a business". Inline errors; submit button full width. Link to the other page. Generic login error (NFR-SEC-10). Password field has show/hide toggle.

## P-07 Account settings
Narrow container, two cards: Profile (name, phone, Telegram) and Change password. Success toast on save.

## P-08 My bookings (student)
List of booking rows (C-10) with status badge, listing, business, preferred date, details, decline reason when declined. Filter tabs: All / Pending / Accepted / Declined / Cancelled. "Cancel request" only on pending (confirm modal). Empty: "No bookings yet. Browse services."

## P-09 Booking modal
Fields: preferred date (date input, min = today, max = +180 days), additional details (textarea, 500-char counter). Shows listing name and price note. Submit "Send request". Success state inside the modal with link "View my bookings".

## P-10 Owner dashboard
Not a KPI wall. A calm page:
1. **Status card** (large): business name and status badge; if pending "Awaiting approval", if rejected reason + "Edit and resubmit", if suspended reason, if none → "Register your business" CTA.
2. **Needs attention:** count of pending bookings with link; list of 3 newest pending requests (compact C-10).
3. **Quick actions:** Add listing, Post update, Edit profile, View public page.
4. **Your listings** compact strip (up to 4).
Owner nav: Overview · Profile · Listings · Bookings · Updates.

## P-11 Business registration / edit
Single-column form in narrow container, grouped with section headings: Basics (name, category, description), Where and when (location, hours), Contact (phone, Telegram: at least one), Images (logo, cover, gallery with drag-to-reorder or up/down buttons, delete). Live character counters. First-time mode submits via EP-15; edit mode via EP-17/19–23. Rejected state shows reason banner and "Resubmit" (EP-18).

## P-12 Owner listings
Table-less list of listing rows (thumbnail, name, type badge, price, availability toggle, "accepts bookings" chip, Edit, Archive). Filter by type. "Add listing" primary button. Disabled with explanation if business not approved.

## P-13 Listing form
Type selector (Product / Service; locked after creation), name, description, price (ETB prefix) + price note, availability, "Accept booking requests" switch (shown only for service), images (≤ 5).

## P-14 Owner bookings
Filter tabs by status; booking rows (C-10, owner variant) show student name, phone (tap to call), date, details. Pending rows have Accept (primary) and Decline (outline) with optional reason modal.

## P-15 Owner announcements
Composer (title, body) at top; list of published announcements with delete. Disabled if business not approved.

## P-16 Notifications
List with unread dot, title, message, relative time; click marks read and navigates to the related booking/business. "Mark all read".

## P-17 Admin dashboard
Header "Overview". Five stat tiles (pending businesses (emphasised, links to P-18), approved businesses, users, bookings, open reports) as quiet cards with Display-serif numerals (not coloured charts). Below: "Awaiting review" list (5 oldest pending businesses) and "Recent activity" (10 entries). One small distribution bar for bookings by status using tokens (no rainbow).

## P-18 Admin businesses
List with status filter tabs (Pending default), search. Row: logo, name, owner, category, submitted date, status badge. Detail view: full submission preview rendered like the public profile, plus an action panel: Approve, Reject (reason modal, required), Suspend (reason), Reinstate.

## P-19 Admin users
Searchable list with role and active filters; row shows name, email, role badge, active state, last login; toggle Deactivate/Reactivate with confirm (disabled for self).

## P-20 Admin categories
List with name, order, business count, active switch; inline rename; add form; reorder with up/down buttons. Delete only shown when business_count = 0.

## P-21 Review moderation
Tabs: Open reports (default) · Dismissed · Upheld · All hidden reviews. Report card: review text, rating, author, business, reporter, reason/details; buttons Dismiss / Uphold (hides review). Hidden reviews tab offers Restore.

## P-22 Activity log
Filterable list (action type, entity); each row: actor, action phrase, entity link, relative + absolute time. Paginated 25 per page.

## P-23 Not found / not available
Friendly serif heading, short explanation, button back to Marketplace (or role home).

## Cross-page states (all pages)
Loading: skeletons matching final layout. Empty: icon, one sentence, one action. Error: message with Retry; network error toast. Forms: disabled submit while pending; preserve input on error.

## Audit notes: open items affecting this document

These items were found during the 2026-12-08 documentation audit. The text above is unchanged. Until the team decides, implement the **interim rule**. Full detail: `docs/10_Implementation_Handoff/audit/03_pending_decisions.md`.

- **INC-008 (shell):** the mobile bottom tab bar allows at most 5 items, but the admin area has 6 sections (Overview, Businesses, Users, Categories, Reviews, Activity). *Interim:* Overview, Businesses, Users, Reviews and a "More" item that opens Categories and Activity.
- **INC-009 (P-21):** the "All hidden reviews" tab and Restore action need a way to list reviews that no endpoint provides. *Interim:* build the Open, Dismissed and Upheld report tabs; Restore is offered on upheld reports; omit the "All hidden reviews" tab until decided.
- **INC-010 (P-01, C-04):** category tiles show a business count, but EP-08 returns none. *Interim:* omit the count from tiles; do not compute it on the client.
- **INC-011 (P-01):** "Newly approved" uses `sort=newest`, whose ordering key is undefined. *Interim:* order by `reviewed_at DESC, id DESC`.
- **INC-012 (P-17):** "5 oldest pending businesses" needs an ordering EP-47 does not define. *Interim:* for `status=pending` the API orders by `submitted_at ASC`; other statuses by `submitted_at DESC`.
- **INC-018 (P-13):** there is no `GET /owner/listings/{id}`. *Interim:* load the edit form from EP-27 with `include_archived=true` and select the listing by id.
- **INC-019 (P-16):** notification click targets are not defined. *Interim mapping:* `related_type=booking` goes to P-08 for a student or P-14 for an owner; `related_type=business` goes to P-10 for an owner.
