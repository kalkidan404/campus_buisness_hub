# 19. UI/UX Design System

> **Updated (2026-12-13):** Visual identity updated to **"Jellyfish"**, replacing the earlier cream-and-gold palette. Machine-readable tokens: `design/design_system/tokens.css` (authoritative) and `tokens.json` (mirror).

**Status: OFFICIALLY APPROVED ("Jellyfish").** Everything outside §2 (typography, spacing, components, accessibility rules, the Bootstrap 5 bridge, the `data-theme` switch) is unchanged.

## 1. Design intent

A premium, curated campus marketplace: sophisticated, warm, modern, distinctive, easy to use. Browsing businesses and products is the heart of the product, so profiles, listing cards and imagery get the most design care.

**Principles:** generous whitespace · refined typography · strong hierarchy · elegant cards · subtle shadows and borders · smooth, restrained motion · clear forms · reusable components · consistent navigation.

**Avoid:** generic marketplace templates, generic admin-dashboard looks (heavy sidebars, rainbow charts, dense grids of KPI tiles), excessive gradients, decorative animation, crowded screens, default Bootstrap blue.

**Signature moves** (what makes it ours, not a template):
1. Serif display headings against a clean sans body: boutique editorial feel.
2. Image-led cards with quiet metadata; rating shown as a small numeral + single star, never a row of five.
3. Small-caps "eyebrow" labels (category, section) with wide tracking.
4. Hairline borders and soft warm shadows instead of heavy boxes.
5. Dark mode as "quiet luxury": near-black warm surfaces, champagne-gold used only for primary actions, links, rating star and focus; crimson only for destructive/error.
6. The owner and admin dashboards reuse the same cards, type and spacing as the marketplace (single-column content with a slim top bar on mobile and a narrow left rail on desktop), so they feel like the same house, not a separate admin template.

## 2. Colour

### 2.1 Approved palette ("Jellyfish", verbatim)

| Name | Hex | Token | Role in the product |
|---|---|---|---|
| Phlox | `#CAA9F3` | `--cbh-phlox` | Dark-mode primary and accent; soft highlights; light-mode chips and tags |
| Verbena | `#B37AD4` | `--cbh-verbena` | Secondary accent; category chips; illustrations; gradients |
| Periwinkle | `#7997E6` | `--cbh-periwinkle` | Links in dark mode; info highlights; gradients |
| Atlantis | `#206ABC` | `--cbh-atlantis` | Light-mode primary (buttons, links); focus of attention |
| Phthalo Blue | `#0E155E` | `--cbh-phthalo-blue` | Dark-mode background; light-mode text and headings |

**Signature gradient (hero banners, empty states, and 404 page only):** `linear-gradient(135deg, #CAA9F3 0%, #B37AD4 30%, #7997E6 60%, #206ABC 100%)` (`--cbh-gradient-signature`). Text on it must be Phthalo Blue `#0E155E` on the first three stops; do not place white text across the whole gradient.

### 2.2 Derived tones (extensions)

The approved five contain no neutrals and no status colours, so neutral surfaces, borders, and status hues tuned to the same temperature are defined in `tokens.css` §2. Do not use them as brand colours.

**No other colours may be introduced.** Hard-coded hex values outside `tokens.css` are a defect (NFR-MNT-03).

### 2.3 Semantic tokens (components use only these)

| Token | Light | Dark |
|---|---|---|
| `--color-bg` | `#F8F5FD` | Phthalo Blue `#0E155E` |
| `--color-bg-sunken` | `#EDE5F8` | `#080C3D` |
| `--color-surface` (cards, inputs) | `#FFFFFF` | `#18207A` |
| `--color-surface-raised` (hover, modals) | `#F1EBFB` | `#222C94` |
| `--color-border` | `#DDD3EF` | `#2C3590` |
| `--color-border-strong` (inputs) | `#767CB6` | `#5A64B8` |
| `--color-text` | Phthalo Blue `#0E155E` | `#F4EFFC` |
| `--color-text-muted` | `#4A4F8A` | `#C3C6EE` |
| `--color-text-link` | Atlantis `#206ABC` | Periwinkle `#7997E6` |
| `--color-primary` / `--color-on-primary` | Atlantis `#206ABC` / `#FFFFFF` | Phlox `#CAA9F3` / Phthalo `#0E155E` |
| `--color-primary-hover` | `#1A5699` | `#D9C0F7` |
| `--color-secondary` / on | `transparent` / Phthalo `#0E155E` | `transparent` / Phlox `#CAA9F3` |
| `--color-accent` / `--color-accent-strong` | Phlox `#CAA9F3` / Verbena `#B37AD4` | Verbena `#B37AD4` / Phlox `#CAA9F3` |
| `--color-focus-ring` | `#7A3FB0` | Phlox `#CAA9F3` |
| `--color-danger` / `-text` / `-bg` / `--color-on-danger` | `#A32030` / `#A32030` / `#F9DDE0` / `#FFFFFF` | `#C0364A` / `#FF9AA5` / `#3A1230` / `#FFFFFF` |
| `--color-success-text` / `-bg` | `#1B6B47` / `#E1F2EA` | `#8FE0B5` / `#0F3A4A` |
| `--color-warning-text` / `-bg` | `#7A4A00` / `#FBE9C6` | `#F5D27A` / `#3A2F4F` |
| `--color-overlay` | `rgba(14,21,94,0.55)` | `rgba(8,12,61,0.72)` |

### 2.4 Contrast verification (WCAG 2.1, computed)

Targets: 4.5:1 for normal text, 3:1 for large text, control borders, and focus rings.

| Pairing | Ratio | Result |
|---|---|---|
| Light: text `#0E155E` on bg `#F8F5FD` | 15.1:1 | Pass |
| Light: muted `#4A4F8A` on bg / surface | 7.0 / 7.6:1 | Pass |
| Light: white on primary `#206ABC` / hover `#1A5699` | 5.5 / 7.4:1 | Pass |
| Light: link `#206ABC` on bg | 5.1:1 | Pass |
| Light: Phthalo on Phlox chip / Verbena chip | 8.1 / 5.2:1 | Pass |
| Light: focus ring `#7A3FB0` on bg | 6.2:1 | Pass |
| Light: input border `#767CB6` on bg | 3.65:1 | Pass (3:1) |
| Light: danger `#A32030` on `#F9DDE0` | 5.9:1 | Pass |
| Light: success `#1B6B47` on `#E1F2EA` | 5.6:1 | Pass |
| Light: warning `#7A4A00` on `#FBE9C6` | 6.3:1 | Pass |
| Dark: text `#F4EFFC` on bg / surface | 14.4 / 12.2:1 | Pass |
| Dark: muted `#C3C6EE` on bg / surface | 9.8 / 8.3:1 | Pass |
| Dark: Phthalo on primary `#CAA9F3` / hover | 8.1 / 10.0:1 | Pass |
| Dark: link Periwinkle on bg | 5.7:1 | Pass |
| Dark: focus ring Phlox on bg | 8.1:1 | Pass |
| Dark: input border `#5A64B8` on bg | 3.07:1 | Pass (3:1) |
| Dark: danger text `#FF9AA5` on `#3A1230` | 8.0:1 | Pass |
| Dark: success `#8FE0B5` on `#0F3A4A` | 7.8:1 | Pass |
| Dark: warning `#F5D27A` on `#3A2F4F` | 8.5:1 | Pass |

**Rules arising from the table**
1. Never put white text on Phlox, Verbena, or Periwinkle. Use Phthalo Blue `#0E155E` text on those three.
2. Never use Atlantis `#206ABC` as text or icon on the dark background; use Phlox for primary and Periwinkle for links.
3. White text on Atlantis is allowed in light mode (5.5:1).
4. Gradients are decoration only (hero banners, empty states, and 404 page). No body text sits on the signature gradient.
5. Dark-mode cards may carry a subtle `box-shadow: 0 0 24px rgba(121,151,230,0.12)` glow, removed under `prefers-reduced-motion` and `prefers-contrast: more`.

## 3. Typography

| Role | Family | Fallback | Weights |
|---|---|---|---|
| Display (headings ≥ 24 px, hero, business names, prices on detail) | **Cormorant Garamond** | Iowan Old Style, Georgia, serif | 600 |
| Body / UI (everything else) | **DM Sans** | system-ui stack, Noto Sans Ethiopic | 400, 500, 700 |

Both are open-licence Google Fonts: load with `display=swap`, only the weights listed (NFR-PERF-02). User content in Amharic falls back to Noto Sans Ethiopic (D-09). Cormorant is never used below 24 px (thin strokes lose legibility); small headings use DM Sans 700.

| Style | Size (token) | Line height | Weight / family | Notes |
|---|---|---|---|---|
| Hero | `--fs-4xl` 40→64 px | 1.15 | Display 600, tracking −0.01em | Landing only |
| H1 | `--fs-3xl` 32→44 | 1.15 | Display 600 | One per page |
| H2 | `--fs-2xl` 32 | 1.3 | Display 600 | Section titles |
| H3 | `--fs-xl` 24 | 1.3 | Display 600 | Card/section subtitles |
| H4 | `--fs-md` 18 | 1.3 | DM Sans 700 | Small headings |
| Body | `--fs-base` 16 | 1.5 (1.7 for long text) | DM Sans 400 | Minimum body size 16 px |
| Small | `--fs-sm` 14 | 1.5 | 400/500 | Metadata, helper text |
| Caption | `--fs-xs` 12 | 1.4 | 500 | Badges only |
| Eyebrow | `--fs-xs` 12 | 1.2 | DM Sans 700, UPPERCASE, `--ls-eyebrow` | Category labels |
| Price | `--fs-lg` 20 (card) / `--fs-xl` 24 (detail) | 1.2 | DM Sans 700 (card), Display 600 (detail) | `ETB 150` format; tabular numerals |

Measure: long text max 68 characters (`max-width: 68ch`).

## 4. Spacing, layout, shape

- 4 px base scale: `--space-1`…`--space-10` (4 → 128 px).
- **Container:** max 1200 px; gutters 16 px (mobile) / 24 px (≥768 px). Narrow container 720 px for forms and reading.
- **Breakpoints (Bootstrap defaults):** xs <576 · sm ≥576 · md ≥768 · lg ≥992 · xl ≥1200. Design mobile-first from 360 px.
- **Section rhythm:** vertical spacing between page sections `--space-8` (64) desktop, `--space-7` (48) mobile.
- **Grids:** business cards 1 col (<576), 2 (≥576), 3 (≥992), 4 (≥1200 only on landing carousels). Gap `--space-5`.
- **Radius:** inputs/buttons `--radius-md` 10; cards `--radius-lg` 16; images inherit card radius; badges `--radius-pill`.
- **Borders:** 1 px `--color-border`; inputs 1 px `--color-border-strong`.
- **Elevation:** cards sit at rest with border only (no shadow); `--shadow-md` on hover/focus-within; menus/modals use `--shadow-lg`. In dark mode, rely on border + surface tone more than shadow.

## 5. Imagery

| Use | Ratio | Treatment |
|---|---|---|
| Business card cover | 4:3 | `object-fit: cover`, radius top matches card |
| Business profile cover | 21:9 desktop / 16:9 mobile | Bottom scrim (`--color-image-scrim`) only where text overlays |
| Logo | 1:1, shown as circle 56 px (card) / 96 px (profile) overlapping cover edge | 2 px `--color-bg` ring |
| Listing image | 1:1 on cards, 4:3 on detail gallery | |
| Missing image | Tinted block (`--color-bg-sunken`) with category glyph in `--color-text-muted`; never a broken-image icon | |

All images: `loading="lazy"` (except above-the-fold), explicit width/height to avoid layout shift, meaningful `alt` (business name; owner-provided alt text for gallery). Icons: **Bootstrap Icons** (SVG), 1.5 px stroke feel, sized 16/20/24, `currentColor`.

## 6. Motion

Restrained. `--dur-fast` 120 ms (hover colour), `--dur-base` 200 ms (card lift, dropdowns), `--dur-slow` 320 ms (modal/toast). Easing `--ease-standard`. Allowed: colour/opacity/transform (translateY ≤ 4 px). Disallowed: parallax, auto-playing carousels, bouncing, looping animation. `prefers-reduced-motion` sets durations to 0 (NFR-ACC-05). Skeleton loaders pulse at most 1.4 s and are static under reduced motion.

## 7. Theming behaviour

1. `data-theme` attribute on `<html>`: `light` or `dark`.
2. Initial value: localStorage `cbh-theme` if present, else `prefers-color-scheme` (FR-UI-02). A tiny inline script in `index.html` sets it before first paint to prevent a flash.
3. Toggle in the header (icon button, `aria-label="Switch to dark mode"`/"light mode"), persists to localStorage (FR-UI-01), wrapped in try/catch.
4. Both modes ship identical layouts. Only tokens change. Images are not altered in dark mode: no filter and no dimming overlay.

## 8. Accessibility rules (NFR-ACC)

- Focus ring: `outline: var(--focus-ring-width) solid var(--color-focus-ring); outline-offset: var(--focus-ring-offset)`. Never remove without a replacement.
- Touch targets ≥ 44 px (`--tap-min`).
- Status = text + icon + colour (never colour alone).
- Form controls have visible `<label>`s; errors linked via `aria-describedby`, announced by `aria-live="polite"`.
- Landmarks: `header`, `nav`, `main`, `footer`. "Skip to content" link first in tab order.
- Modals trap focus, close on Esc, return focus to trigger.
- Star rating input is a radio group (keyboard arrow keys), not clickable divs.
- Page `<title>` updates on route change; focus moves to the page `<h1>` after navigation.

## 9. Status colours (badges)

| Status | Light | Dark | Label |
|---|---|---|---|
| pending | warning bg/text | warning bg/text (gold on umber) | "Pending" |
| approved / accepted / visible | success bg/text | success bg/text | "Approved" / "Accepted" |
| rejected / declined | danger bg/text | danger bg/text | "Rejected" / "Declined" |
| suspended / hidden / cancelled | info bg/text with `--color-border-strong` outline | same | "Suspended" / "Hidden" / "Cancelled" |
| unavailable | info bg/text | same | "Unavailable" |

Each badge has a leading 16 px icon (clock, check, x, pause/eye-slash, dash) so meaning never depends on colour.

## 10. Implementation notes for Bootstrap

1. Import Bootstrap **CSS only** (no bundle JS); use React-Bootstrap for primitives.
2. Import `tokens.css` **after** Bootstrap CSS. Its §5 bridge maps Bootstrap `--bs-*` variables to tokens.
3. Set `data-bs-theme` in sync with `data-theme` so Bootstrap's own form/utility dark styles follow.
4. Do not use `.btn-primary`/`.card`/`.navbar` defaults unstyled. Always use the CBH components (see `03_component_specifications.md`) which wrap them with token-based classes (`.cbh-btn`, `.cbh-card`, …).
5. No utility colour classes like `text-primary`, `bg-light`, `bg-dark`.
6. The Bootstrap bridge in `tokens.css` §5 maps body, link, border and focus variables only. Bootstrap's stock component classes (`.btn-*`, `.card`, `.navbar`) take their colours from component-level variables that the bridge does not set. This is why rule 4 requires the CBH wrapper components rather than stock classes.