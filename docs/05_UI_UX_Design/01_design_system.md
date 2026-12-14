# 19. UI/UX Design System

> **Audit note (2026-12-08):** two derived status tones fall slightly below the 4.5:1 text-contrast target (see §2.3 and §2.5). The approved palettes are unaffected. The decision is recorded as INC-013 in `docs/10_Implementation_Handoff/audit/03_pending_decisions.md`.

**Status: OFFICIALLY APPROVED.** The visual identity (Minimalist Earthy Boutique + High-Contrast Quiet Luxury) and both ten-colour palettes are fixed decisions. Do not replace, postpone or re-interpret them. Machine-readable tokens: `design/design_system/tokens.css` (authoritative) and `tokens.json` (mirror).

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

### 2.1 Approved palettes (verbatim)

| Light: Minimalist Boutique | Hex | Token |
|---|---|---|
| Warm Alabaster | `#EFE6D8` | `--cbh-warm-alabaster` |
| Oatmeal / Sand | `#D2C2AE` | `--cbh-oatmeal-sand` |
| Warm Taupe | `#8E7F6E` | `--cbh-warm-taupe` |
| Muted Olive | `#555843` | `--cbh-muted-olive` |
| Deep Espresso | `#2C221E` | `--cbh-deep-espresso` |

| Dark: High-Contrast Luxury | Hex | Token |
|---|---|---|
| Obsidian | `#14110F` | `--cbh-obsidian` |
| Dark Umber | `#4A3525` | `--cbh-dark-umber` |
| Champagne Gold | `#E6C280` | `--cbh-champagne-gold` |
| Warm Ivory | `#E5D9C5` | `--cbh-warm-ivory` |
| Velvet Crimson | `#9E2A2B` | `--cbh-velvet-crimson` |

### 2.2 Role of each approved colour

| Colour | Light-mode role | Dark-mode role |
|---|---|---|
| Alabaster | Page background; text on primary/danger fills | n/a |
| Oatmeal | Borders, dividers, image placeholders | n/a |
| Taupe | Strong UI borders (inputs, outlined buttons); decorative only | n/a |
| Olive | Primary buttons, links, active nav, rating star, success | n/a |
| Espresso | Body text, headings, secondary (dark) buttons, inverse surfaces | n/a |
| Obsidian | n/a | Page background; text on gold |
| Umber | n/a | Borders, dividers, selected/tint backgrounds |
| Champagne Gold | n/a | Primary buttons, links, rating star, focus ring (restrained) |
| Ivory | n/a | Body text, headings |
| Crimson | Error/destructive text and fills | Destructive fills with ivory text only |

### 2.3 Derived tones

A few surfaces and states (raised card, sunken field, hover, muted text, tints) are mixes of approved colours. They are listed in `tokens.css` §2 with their mix recipe. They are tone adjustments, not new hues. Four tones are **hand-tuned** (no exact mix recipe) or are extensions outside the approved palettes (`#433730`, `#822828`, `#B03234`, `#8A5A12` / `#E8D8B8`).

**No other colours may be introduced.** Hard-coded hex values outside `tokens.css` are a defect (NFR-MNT-03).

### 2.4 Semantic tokens (components use only these)

| Token | Light | Dark |
|---|---|---|
| `--color-bg` | Alabaster `#EFE6D8` | Obsidian `#14110F` |
| `--color-bg-sunken` | `#E5D9C9` | `#0D0B0A` |
| `--color-surface` (cards) | `#F8F4ED` | `#241C16` |
| `--color-surface-raised` (modals, menus) | `#F8F4ED` | `#32251B` |
| `--color-border` | Oatmeal `#D2C2AE` | Umber `#4A3525` |
| `--color-border-strong` (inputs) | Taupe `#8E7F6E` | `#886D49` |
| `--color-text` | Espresso `#2C221E` | Ivory `#E5D9C5` |
| `--color-text-muted` | `#5D534C` | `#9C9385` |
| `--color-text-link` | Olive `#555843` | Gold `#E6C280` |
| `--color-primary` / `--color-on-primary` | Olive / Alabaster | Gold / Obsidian |
| `--color-primary-hover` | `#4B4A3A` | `#EACB93` |
| `--color-secondary` / on | Espresso / Alabaster | transparent (outline) / Ivory |
| `--color-focus-ring` | Espresso | Gold |
| `--color-danger` (fill) / on | Crimson / Alabaster | Crimson / Ivory |
| `--color-danger-text` | Crimson | `#C28278` |
| `--color-danger-bg` | `#E5CFC3` | `#361716` |
| `--color-success-text` / bg | Olive / `#D8D1C2` | Ivory / Umber |
| `--color-warning-text` / bg | `#8A5A12` / `#E8D8B8` | Gold / `#32251B` |
| `--color-overlay` | `rgba(44,34,30,.55)` | `rgba(0,0,0,.65)` |

### 2.5 Contrast verification (WCAG 2.1, computed)

| Pair | Ratio | Use | Pass |
|---|---|---|---|
| Light: Espresso on Alabaster | 12.5:1 | Body text | AA/AAA |
| Light: Muted text `#5D534C` on Alabaster | 6.0:1 | Secondary text | AA |
| Light: Olive on Alabaster | 5.9:1 | Links, primary button label (Alabaster on Olive) | AA |
| Light: Crimson on Alabaster | 6.0:1 | Error text | AA |
| Light: Taupe on Alabaster | 3.1:1 | Borders/icons only (≥3:1); never text | AA non-text |
| Dark: Ivory on Obsidian | 13.5:1 | Body text | AA/AAA |
| Dark: Gold on Obsidian | 11.1:1 | Links, primary button (Obsidian on Gold) | AA/AAA |
| Dark: Ivory on Umber surface `#241C16` | 12.0:1 | Card text | AA/AAA |
| Dark: Muted `#9C9385` on Obsidian / card | 6.2 / 5.5:1 | Secondary text | AA |
| Dark: Ivory on Crimson | 5.3:1 | Danger button label | AA |
| Dark: Danger text `#C28278` on Obsidian / card | 6.0 / 5.4:1 | Error text | AA |
| Dark: Strong border `#886D49` on Obsidian | 3.9:1 | Input borders | AA non-text |

**Rules arising from the table**
1. Taupe is never text; in light mode it is only for input/outline borders and decorative icons.
2. Olive on Oatmeal is large-text only.
3. Crimson never appears as text on dark backgrounds; use `--color-danger-text`.
4. The gold and crimson accents stay restrained: at most one gold filled button per viewport region; crimson only for errors, destructive actions and the "Reported" flag.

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