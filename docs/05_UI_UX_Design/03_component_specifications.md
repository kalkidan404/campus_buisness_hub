# 20b. Component Specifications

All components are React function components styled **only** with design tokens. Each lives in `frontend/src/components/`. Variants/states must exist in both themes. Class prefix `cbh-`.

| ID | Component | Purpose |
|---|---|---|
| C-01 | Button | Actions |
| C-02 | IconButton / ThemeToggle | Compact actions |
| C-03 | SearchField | Keyword search |
| C-04 | CategoryChip | Filter pills / category tiles |
| C-05 | BusinessCard | Marketplace item |
| C-06 | ListingCard | Product/service item |
| C-07 | Price | Consistent price display |
| C-08 | RatingStars / RatingInput | Display and capture rating |
| C-09 | ReviewItem | Single review |
| C-10 | BookingRow | Booking in lists |
| C-11 | Modal | Dialogs (booking form, confirmations) |
| C-12 | Lightbox / Gallery | Image viewing |
| C-13 | Form controls | Input, Textarea, Select, Switch, SegmentedControl, FileUpload, DateField |
| C-14 | Pagination | Paged lists |
| C-15 | StatusBadge | Status display |
| C-16 | Toast | Feedback |
| C-17 | EmptyState / ErrorState / Skeleton | Non-happy states |
| C-18 | AppHeader / MobileNav / Footer / OwnerAdminNav | Shell |
| C-19 | StatTile | Admin overview numbers |
| C-20 | NotificationBell / NotificationItem | Notifications |
| C-21 | ImageWithFallback | Image presentation |
| C-22 | ConfirmDialog | Destructive confirmations |

## C-01 Button
Variants: `primary`, `secondary`, `ghost`, `danger`. Sizes: `md` (min-height 44 px), `lg` (52 px), `sm` (36 px, desktop dense areas only).

| Variant | Light | Dark |
|---|---|---|
| primary | bg `--color-primary`, text `--color-on-primary`; hover `--color-primary-hover` | same tokens (gold fill, obsidian text) |
| secondary | light: bg `--color-secondary`, text `--color-on-secondary` | dark: transparent, 1 px `--color-border-strong`, text ivory; hover bg `--color-secondary-hover` |
| ghost | transparent, text `--color-text`; hover `--color-bg-sunken` | same |
| danger | bg `--color-danger`, text `--color-on-danger`; hover `--color-danger-hover` | same |

Shape `--radius-md`, font DM Sans 500 16 px, horizontal padding `--space-5`. States: hover (120 ms colour change), focus-visible (ring), active (translateY 1 px), disabled (opacity .5, `aria-disabled`, no hover), loading (spinner replaces label, width fixed, `aria-busy`). Primary: at most one per region.

## C-02 IconButton / ThemeToggle
44×44 px hit area, 20 px icon, `aria-label` required. ThemeToggle shows sun in dark mode and moon in light mode.

## C-03 SearchField
Input with leading magnifier icon, clear button when non-empty, `role="search"` wrapper. Height 52 px on landing (`lg`), 44 px elsewhere. Submits on Enter; on Marketplace debounces 350 ms. Max 80 chars.

## C-04 CategoryChip
Pill (`--radius-pill`), 40 px high, 1 px `--color-border-strong`, text `--color-text`. Selected: fill `--color-primary`, text `--color-on-primary`. `aria-pressed`. "All" chip first. Tile variant (landing): 96 px tall card with icon, name, and business count.

## C-05 BusinessCard
Anatomy (top→bottom): image (4:3, C-21) · eyebrow category · name (Display, 24 px, 2-line clamp) · one-line description clamp (muted) · footer row: rating (★ 4.6 (12) or "New") and location (truncated).
- Surface `--color-surface`, 1 px `--color-border`, radius `--radius-lg`, padding `--space-4` below image.
- Hover/focus-within: `--shadow-md`, image scale 1.02 (200 ms) within overflow hidden, translateY −2 px.
- Entire card is one link (`<a>` on the name stretched via `::after`); only one tab stop.
- Logo overlay: 40 px circle bottom-left of image with ring (optional, if logo exists).

## C-06 ListingCard
Square image (1:1) with type eyebrow ("SERVICE"/"PRODUCT"), name (DM Sans 700 18 px), C-07 price, availability badge if unavailable, "Bookable" chip with calendar icon if `accepts_bookings`. Same surface/border/hover as C-05 but flatter (radius `--radius-md`). Links to P-04.

## C-07 Price
Format `ETB 1,250` (grouping separator, no decimals when .00, 2 decimals otherwise), tabular numerals; `null` → "Contact for price" in muted text. Optional note below in `--fs-sm` muted ("per hour").

## C-08 RatingStars / RatingInput
Display: single filled star icon (`--color-accent`), numeral (500), count in muted parentheses. Detail variant draws five stars with partial fill (SVG clip) and `aria-label="Rated 4.6 out of 5 from 12 reviews"`. Input: radio group of five star buttons (44 px), arrow-key navigation, label "Your rating", selected stars filled `--color-accent`, hover preview.

## C-09 ReviewItem
Reviewer display name (e.g., "Selam T."), small star display, date (relative; absolute in `title`), comment (preserve line breaks, rendered as text). Actions (right, ghost small): "Report" for others' reviews (student only); "Edit" for own. "Edited" marker if `updated_at` > `created_at`. Hidden review (moderation views only) shows a "Hidden" badge.

## C-10 BookingRow
Surface card row: left: listing name (700) + business (muted); middle: preferred date (formatted "Tue 10 Dec 2026"), details (clamped, expandable); right: StatusBadge and actions.
- Student variant: "Cancel request" (ghost, danger text) when pending; decline reason line when declined.
- Owner variant: student name, phone link; Accept (primary sm) + Decline (secondary sm) when pending.
- Mobile: stacked; actions full width.

## C-11 Modal
Centered dialog on desktop (max 520 px, `--radius-lg`, `--shadow-lg`, `--color-surface-raised`), bottom sheet on mobile (full width, top radius). Overlay `--color-overlay`. Focus trap, Esc closes, `aria-modal`, labelled by title, restores focus. Scroll locked on body.

## C-12 Lightbox / Gallery
Gallery thumbnails (4:3, radius md). Lightbox: full-screen overlay on `--color-overlay`, image `object-fit: contain`, prev/next buttons and arrow keys, swipe on touch, close button and Esc, counter "3 / 8", alt text announced.

## C-13 Form controls
- Label above control (DM Sans 500 14 px), optional helper text (muted), error text (`--color-danger-text` with leading icon).
- Input/select/textarea: height 48 px (textarea min 120 px), 1 px `--color-border-strong`, radius md, bg `--color-surface`, placeholder `--color-text-muted`. Focus: 2 px focus ring + border `--color-text`. Error: border `--color-danger-text`, `aria-invalid`.
- Switch: 48×28 track; on = `--color-primary`; includes visible text label.
- SegmentedControl: two or three options as radio group, selected fill `--color-primary`.
- FileUpload: dashed 1 px `--color-border-strong` dropzone with preview thumbnails, remove button, shows allowed types/size (JPEG, PNG, WebP, ≤ 5 MB), client-side pre-check; server remains authoritative.
- DateField: native `<input type="date">` with min/max.
- Character counter (e.g., "120/500") in muted, turns `--color-danger-text` at limit.

## C-14 Pagination
Prev / "Page 2 of 7" / Next (ghost buttons); on desktop also numbered pages (max 7 visible). Updates URL, scrolls to list top, moves focus to results heading.

## C-15 StatusBadge
Pill, `--fs-xs` 12 px weight 500, sentence case (not uppercase), 28 px high, icon 14 px + label. Colour mapping in design system §9. Props: `status`, optional `kind` (`business|booking|review|report|listing`).

## C-16 Toast
Token-coloured raised surface with left 3 px accent (success: `--color-primary`; error: `--color-danger-text`), auto-dismiss 5 s (errors persist until dismissed), `role="status"` (`role="alert"` for errors), pause on hover, dismiss button.

## C-17 EmptyState / ErrorState / Skeleton
EmptyState: line icon (48 px, muted), Display H3 title, one-sentence body, one action button. ErrorState: same layout with "Try again". Skeleton: `--color-bg-sunken` blocks with radius matching target, shimmer ≤ 1.4 s (static when reduced motion).

## C-18 Shell components
AppHeader (64 px sticky), MobileNav (sheet), Footer, OwnerAdminNav (bottom tab bar < 992 px; left rail ≥ 992 px, 248 px, active item: 3 px left bar `--color-primary` + `--color-text` label, no filled blocks). Skip link visible on focus.

## C-19 StatTile
Card with eyebrow label, large numeral (Display 600, `--fs-3xl`), optional supporting line, optional link arrow. No chart junk, no coloured backgrounds. "Pending businesses" tile gets a 3 px top border in `--color-primary`.

## C-20 NotificationBell / NotificationItem
Bell icon button with count pill (`--color-primary` fill, max "9+") ; polls every 60 s while the tab is visible. Item: unread dot (`--color-primary`), title (700), message, relative time. Click marks read and navigates.

## C-21 ImageWithFallback
Wrapper with fixed ratio box, `srcset` using API `thumb`/`card`/`full` URLs, lazy loading, blur-free fade-in (200 ms), fallback block (design system §5) on error or missing image.

## C-22 ConfirmDialog
Modal variant: title, one-sentence consequence, Cancel (secondary/ghost) + confirm (`danger` for destructive actions, otherwise primary). Initial focus on Cancel for destructive confirmations.

## Component → requirement coverage

| Components | Requirements |
|---|---|
| C-03, C-04, C-05, C-14 | FR-DSC-01..03, 06, 07 |
| C-06, C-07, C-12, C-21 | FR-PRD-08, FR-BIZ-07 |
| C-08, C-09 | FR-REV-01, 02, 04, 07 |
| C-10, C-11, C-22 | FR-BKG-01, 03..07 |
| C-02, C-18 | FR-UI-01, 02; NFR-USA-01 |
| C-13, C-16, C-17 | NFR-USA-03, 04 |
| C-15, C-19 | FR-ADM-01, FR-BIZ-02 |
| C-20 | FR-BKG-08 |
