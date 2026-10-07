# Brand Theme Specification — "Calibrated"
### Wrangler Surgical Instruments · Website + Admin · v1.0

Single source of truth for color, type, spacing, shape, components, imagery and motion. Implemented once as Tailwind v4 `@theme` tokens (`styles/tokens.css`); no raw hex or magic numbers anywhere else in the codebase.

---

## 1. Brand personality

**Exacting · Calm · Craft-led · Credible.** A manufacturer that measures everything and says only what it can prove. It speaks like a spec sheet written by someone who cares: short, concrete, numbered.

| Is | Is not |
|---|---|
| Precise, editorial, quietly confident | Flashy, "techy", startup-playful |
| Evidence-first (numbers, certificates, dimensions) | Slogan-first, vague superlatives |
| Warm-clinical (steel, teal, paper) | Cold-sterile (pure white + generic blue) |
| Dense where work happens (admin, tables) | Dense everywhere |

## 2. Visual direction — *Calibrated*

**Concept:** surgical instruments are defined by measurement — length, tip, grade, tolerance. The identity borrows from **engineering drawings and instrument catalogue plates**: hairline rules, ruler ticks, dimension callouts, index numbers, mono spec labels. This replaces the original site's repeated hex-pattern banners and gives every page the same recognizable "language" without repeating the same layout.

**Signature devices (each has a job):**
1. **Ruler edge** — fine tick marks along a section's edge. Job: shows scroll position/section index; the 4svh peek of the next section shows its ruler as a "more below" cue.
2. **Dimension callout** — a line with end-ticks and a mono label (`178 mm · 7 in`). Job: communicates real product size on plates and in the hero.
3. **Plate** — a neutral steel-toned frame for each instrument (4:5), with index number and SKU. Job: consistent, comparable product presentation.
4. **Index numerals** — `01 / 08` section counters in mono. Job: orientation.
5. **Hairline grid** — 1 px rules structure layouts instead of boxes/shadows.

**Composition:** asymmetric, left-aligned editorial layouts; wide margins; deliberate whitespace; large type against small mono detail. Sections change structure (index list, pinned story, tag wall, tabs, map) — never the same card row twice.

**Avoid:** gradients (except legibility scrims), glassmorphism, blobs, glows, floating 3D objects, centered-hero-plus-two-buttons, stacks of identical rounded cards, decorative stats.

## 3. How the system was derived
| Input | Decision it drove |
|---|---|
| **Original site** — measured top-bar/section teal `#04788D`, navy nav text, pale blue-grey footer, Nexa-style geometric type | Keep **teal as the heritage hue** (brand recognition) but deepen and de-saturate into a **Petrol** family; drop the navy and pale-blue "template" look |
| **Instrument imagery** — brushed steel, gold tungsten-carbide handles, colored ring markers | **Steel** neutrals and a sparing **Tungsten Gold** accent come from the product itself |
| **`download.md`** (Awwwards token spec) — Inter Tight, 14 px base, neutral near-black/near-white surfaces `#222/#f8f8f8/#e9e9e9`, 8 px radius, 300 ms motion, WCAG 2.2 AA, 7-state component rule, "use semantic tokens, not raw hex", "no one-off spacing" | Adopted: **Inter Tight**, 8 px control radius, 300 ms instant-motion token, semantic token naming, 7-state matrix, AA contrast, strict token discipline. **Not adopted:** its weight-300 body at 14 px/28 px line-height (too thin and loose for dense admin and medical copy) and its odd spacing values (9.6 px, 15.6 px — extraction artefacts) → replaced by a clean 4 px grid. Awwwards' own brand (black/white showcase) is *not* copied |
| **Admin samples** | Light canvas + white panels (B); single data hue; ink sidebar as our twist |

---

## 3.1 Official Logo Identity & Usage Specifications

The brand identity uses the official Wrangler Surgical logo verified from the live site: the teal cardiogram pulse "W" circle emblem with bold italic *"rangler Instruments"* lettering.

### Logo Variants & Asset Mapping
| Variant | Asset Path | Dimensions | Target Background | Description |
|---|---|---|---|---|
| **Primary Logo** | `public/brand/wrangler-logo.png` | 250 × 80 px | Light surfaces (`#F5F7F7`, `#FFFFFF`) | Heritage Teal `#04788D` mark and typography for navbar, invoices, contact forms |
| **Dark / Reverse Logo** | `public/brand/wrangler-logo-white.png` | 250 × 80 px | Dark surfaces (`#0A1214`, `#111B1E`) | Heritage Teal `#04788D` emblem with crisp pure white `#FFFFFF` typography for Hero and Admin sidebar |
| **Square Symbol / Favicon** | `public/brand/wrangler-symbol.png` | 64 × 64 px | Any container (1:1 aspect) | Isolated circular pulse "W" emblem for favicon, app icon, compact mobile bars |

### Usage & Clear-Space Rules
1. **Clear Space**: The minimum clear space surrounding the logo must be equal to half the height of the pulse emblem (`X = 0.5 × H`). No text, graphics, or borders may intrude into this zone.
2. **Minimum Sizing**:
   - Desktop Full Logo: Minimum width `160 px` (height `51 px`).
   - Mobile Full Logo: Minimum width `120 px` (height `38 px`).
   - Symbol Mark: Minimum `24 × 24 px` (favicon: `16 × 16 px`).
3. **Prohibited Treatments**:
   - Do not distort, stretch, or alter the aspect ratio of the logo.
   - Do not apply drop shadows, glows, or bevels to the logo files.
   - Do not place the primary teal-text logo over dark or busy photographic backgrounds without using `wrangler-logo-white.png`.

---

## 4. Color

### 4.1 Core palettes
| Family | Role | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Petrol** (primary) | Action, links, data hue | `#EDF6F7` | `#D4EBEE` | `#A9D5DB` | `#72B8C2` | `#3A98A6` | `#12798A` | `#0B6272` | `#084E5B` | `#063B45` | `#052A32` |
| **Steel** (neutral) | Surfaces, borders, text | `#F5F7F7` | `#E9EDEE` | `#D6DDDF` | `#B7C2C5` | `#8A999D` | `#66767B` | `#5A696E` | `#4A585D` | `#2F3A3F` | — |
| **Ink** (dark) | Dark surfaces, sidebar, primary text | — | — | — | — | — | — | — | `#27363B` | `#1A262A` | `#111B1E` → **950** `#0A1214` |
| **Tungsten** (accent) | Micro-highlights: ticks, active markers, TC/Triple-Forged badge | — | — | — | — | `#D2A93A` | `#B8892B` | — | `#7F5F0F` | — | — |

Heritage reference: the original teal `#04788D` sits between Petrol-500 and Petrol-600.

### 4.2 Semantic status
| Status | Solid | Text-on-tint | Tint |
|---|---|---|---|
| Success | `#1B7F55` | `#17704A` | `#E3F3EA` |
| Warning | `#A86A0B` | `#945A06` | `#FBF1DC` |
| Error | `#B3261E` | `#B3261E` | `#FCEAE8` |
| Info | `#1B6BA8` | `#1B6BA8` | `#E4F0F9` |

### 4.3 Verified contrast (computed WCAG ratios)
| Pair | Ratio | Use |
|---|---|---|
| Ink-900 `#111B1E` on Steel-50 `#F5F7F7` | **16.3** | Body text |
| Steel-600 `#5A696E` on Steel-50 | **5.3** | Muted text (the minimum muted tone) |
| Steel-700 `#4A585D` on Steel-50 | **6.9** | Secondary text |
| Petrol-600 `#0B6272` on white / Steel-50 | **7.0 / 6.5** | Links, primary button bg (white text 7.0) |
| Petrol-500 `#12798A` on white / Steel-50 | **5.1 / 4.7** | Large UI accents, icons, focus |
| Petrol-800 on Petrol-100 | **7.5** | Tinted badges |
| Steel-50 on Ink-950 | **17.6** | Text on dark |
| Steel-300 `#B7C2C5` on Ink-950 | **10.4** | Muted text on dark |
| Petrol-300 `#72B8C2` on Ink-950 | **8.4** | Links / focus ring on dark |
| Tungsten-400 `#D2A93A` on Ink-950 | **8.5** | Accent on dark |
| Tungsten-700 `#7F5F0F` on white | **5.9** | Accent **text** on light |
| Warning `#945A06` on tint `#FBF1DC` | **5.0** | Warning text |
| Error `#B3261E` on tint | **5.6** | Error text |

**Rules:** `Steel-500 #66767B` is allowed only on pure white for ≥ 18 px text or non-text UI (4.7 on white, 4.4 on Steel-50 → *not* AA for body on Steel-50). Tungsten-400/500 never carry text on light backgrounds. Success tint text color must be re-verified by automated contrast tests in `P1-03`.

### 4.4 Gradients
Only **legibility scrims** over photography: `ink-950 @ 70% → 0%`, directional, behind text. No decorative gradients anywhere. This fixes the original hero where white text sat on a bright photo.

## 5. Tokens (Tailwind v4, `styles/tokens.css`)

```css
@theme {
  /* palette */
  --color-petrol-50:#EDF6F7; --color-petrol-100:#D4EBEE; --color-petrol-200:#A9D5DB;
  --color-petrol-300:#72B8C2; --color-petrol-400:#3A98A6; --color-petrol-500:#12798A;
  --color-petrol-600:#0B6272; --color-petrol-700:#084E5B; --color-petrol-800:#063B45; --color-petrol-900:#052A32;
  --color-steel-50:#F5F7F7;  --color-steel-100:#E9EDEE; --color-steel-200:#D6DDDF; --color-steel-300:#B7C2C5;
  --color-steel-400:#8A999D; --color-steel-500:#66767B; --color-steel-600:#5A696E; --color-steel-700:#4A585D; --color-steel-800:#2F3A3F;
  --color-ink-700:#27363B;   --color-ink-800:#1A262A;   --color-ink-900:#111B1E;   --color-ink-950:#0A1214;
  --color-tungsten-400:#D2A93A; --color-tungsten-500:#B8892B; --color-tungsten-700:#7F5F0F;

  /* type */
  --font-sans:"Inter Tight",ui-sans-serif,system-ui,sans-serif;
  --font-mono:"JetBrains Mono",ui-monospace,SFMono-Regular,monospace;

  /* shape */
  --radius-none:0; --radius-sm:4px; --radius-md:8px; --radius-lg:12px; --radius-pill:999px;

  /* motion */
  --duration-fast:150ms; --duration-instant:300ms; --duration-slow:700ms; --duration-story:1100ms;
  --ease-out-expo:cubic-bezier(.16,1,.3,1); --ease-in-out-quart:cubic-bezier(.76,0,.24,1);

  /* layout */
  --section-h:96svh; --header-h:4.5rem; --content-max:90rem;
}

/* semantic layer — components use ONLY these */
:root, [data-theme="site"] {
  --canvas:var(--color-steel-50);   --surface:#fff;               --surface-sunken:var(--color-steel-100);
  --surface-inverse:var(--color-ink-950); --surface-brand:var(--color-petrol-700);
  --text:var(--color-ink-900);      --text-muted:var(--color-steel-600); --text-inverse:var(--color-steel-50);
  --border:var(--color-steel-200);  --border-strong:var(--color-steel-300);
  --primary:var(--color-petrol-600); --primary-hover:var(--color-petrol-700); --primary-active:var(--color-petrol-800);
  --on-primary:#fff; --accent:var(--color-tungsten-400); --accent-text:var(--color-tungsten-700);
  --focus:var(--color-petrol-500);
}
[data-theme="admin"] {
  --canvas:var(--color-steel-50); --surface:#fff; --sidebar:var(--color-ink-900);
  --sidebar-text:var(--color-steel-300); --sidebar-active:var(--color-ink-700);
  --focus:var(--color-petrol-500);
}
.on-dark { --text:var(--color-steel-50); --text-muted:var(--color-steel-300);
  --border:var(--color-ink-700); --focus:var(--color-petrol-300); --primary:var(--color-steel-50); --on-primary:var(--color-ink-950); }
```

## 6. Typography

**Families:** **Inter Tight** (UI, body, display — as in `download.md`) and **JetBrains Mono** (SKUs, dimensions, index numerals, table figures). Self-hosted (Fontsource), subset Latin, `font-display: swap`, variable weights. Display uses tight tracking and weight 600; large lead paragraphs may use weight 300.

### 6.1 Site scale (fluid)
| Token | Size | Line-height | Tracking | Weight | Use |
|---|---|---|---|---|---|
| `display-xl` | `clamp(3rem, 1rem + 7vw, 7.5rem)` | 0.95 | −0.035em | 600 | Hero headline |
| `display-lg` | `clamp(2.5rem, 1rem + 5vw, 5rem)` | 1.0 | −0.03em | 600 | Section headlines |
| `h1` | `clamp(2.25rem, 1.5rem + 3vw, 3.5rem)` | 1.05 | −0.025em | 600 | Page titles |
| `h2` | `clamp(1.75rem, 1.25rem + 1.8vw, 2.5rem)` | 1.1 | −0.02em | 600 | Subsections |
| `h3` | 1.375rem (22) | 1.25 | −0.01em | 600 | Cards, spec groups |
| `lead` | 1.25rem (20) | 1.5 | 0 | 300 | Intro paragraphs |
| `body` | 1rem (16) | 1.6 | 0 | 400 | Running text |
| `small` | 0.875rem (14) | 1.5 | 0 | 400 | Captions |
| `eyebrow` | 0.8125rem (13) mono, uppercase | 1.2 | +0.08em | 500 | Section labels `01 / QUALITY` |

### 6.2 Admin scale (from `download.md`, extended)
`xs 13 · sm 14 (base) · md 15 · lg 16 · xl 18 · 2xl 20 · 3xl 22 · kpi 28 (tabular-nums, 600) · title 24`. Base 14 px / 1.45 / weight 400. All numerals `tabular-nums`; money, SKUs and IDs in mono.

**Rules:** max line length 68 ch for reading text; no text below 13 px; links underlined or otherwise non-color-distinguished in running text.

## 7. Spacing, radius, shadow

**Spacing:** 4 px base grid → `1=4 · 2=8 · 3=12 · 4=16 · 6=24 · 8=32 · 12=48 · 16=64 · 24=96 · 32=128`. Page gutters `clamp(1rem, 4vw, 3rem)`. Section internal rhythm: 12 / 24 / 48 / 96. No other values without a token.

**Radius:** `none` for plates, tables, image frames, rulers (instrument/engineering feel) · `sm 4` site buttons/inputs · `md 8` admin controls, cards, menus · `lg 12` dialogs/drawers · `pill` status chips only. **Max 12 px anywhere** (the sample admin's ~32 px shell is rejected).

**Elevation — borders first, shadows rarely:**
| Token | Value | Use |
|---|---|---|
| `shadow-hairline` | `0 0 0 1px rgb(10 18 20 / .08)` | Default separation |
| `shadow-raise` | `0 1px 2px rgb(10 18 20 / .06), 0 8px 24px -12px rgb(10 18 20 / .18)` | Menus, sticky bars |
| `shadow-overlay` | `0 24px 64px -24px rgb(10 18 20 / .35)` | Dialogs, drawers |

## 8. Components

### 8.1 Surface hierarchy
`canvas` (page) → `surface` (panels) → `surface-sunken` (wells, table headers) → `surface-inverse` (dark sections, admin sidebar) → `surface-brand` (rare Petrol-700 band: one per page max).

### 8.2 Buttons
| Variant | Default | Hover | Active | Notes |
|---|---|---|---|---|
| **Primary** | bg `primary`, text `on-primary` | `primary-hover` | `primary-active` + 1 px translateY | One per view region |
| **Inverse** (on dark) | bg steel-50, text ink-950 | bg white | steel-200 | Hero/dark sections |
| **Secondary** | transparent, 1 px `border-strong`, text `text` | border `text` | `surface-sunken` | |
| **Ghost** | text only | `surface-sunken` | steel-200 | Toolbars |
| **Destructive** | error solid, white | darker 8% | darker 14% | Always confirmed in a dialog |
| **Link** | underline offset 4 px + arrow glyph that shifts 3 px on hover | | | Inline CTAs |

Sizes: `sm 32 · md 40 · lg 48 px` (touch primaries ≥ 44). Icon + label gap 8 px (Lucide 16/20). **Loading:** spinner replaces icon, label stays, width locked, `aria-busy`. **Disabled:** 40% opacity, `aria-disabled`, no hover. **Focus-visible:** 2 px `focus` outline, 2 px offset (never removed).

### 8.3 Inputs
Label always visible above (never placeholder-only); height `44` site / `36` admin; 1 px `border-strong` → hover `text-muted` → focus 2 px `focus` ring; **error:** `error` border + icon + message linked by `aria-describedby`; help text `text-muted`; disabled `surface-sunken`. Selects/comboboxes via Radix; phone input supports `+92` mask; file drop shows type/size rules and per-file progress.

### 8.4 Cards & patterns
- **Plate (product card):** square corners, hairline border, steel-100 background, 4:5 image, index + SKU in mono top-left, dimension label bottom, title below. Hover/focus: border → `text`, "Add to quote" affordance slides in (transform only). Touch: persistent small add button.
- **Cert tag:** ID-card style (logo, body, number, validity), hairline border; flips/expands on hover or focus.
- **Admin card:** `surface`, 1 px border, `radius-md`, 16–24 px padding, header with title + actions.
- **KPI card:** label (13 px muted) · value (28 px tabular) · delta chip (success/error text-on-tint) · 1-hue sparkline in Petrol-500.
- **Status pill** (semantic only): `success` delivered/accepted/in stock · `info` confirmed/quoted · `warning` pending/low stock/expiring · `error` cancelled/failed/declined · `neutral` draft/archived.
- **Tables:** sticky header (`surface-sunken`), 44 px rows (36 dense), zebra off, row hover `petrol-50`, numerals right-aligned, mono IDs, row actions in a trailing menu.
- **Dialog/Drawer:** `radius-lg`, `shadow-overlay`, scrim ink-950 @ 60%, focus trap, Esc closes.

### 8.5 Required state matrix (every interactive component, per `download.md`)
`default · hover · focus-visible · active · disabled · loading · error` — each documented in the component's story with keyboard, pointer and touch behavior, long-content/overflow handling and an empty state where applicable.

## 9. Iconography & imagery

**Icons:** Lucide only; 1.5 px stroke, sizes 16 / 20 / 24; one weight, never filled; color inherits text. Category pictograms (optional `FUT`) must be drawn to the same stroke spec.

**Product photography — "specimen":** instrument on a neutral steel-100/200 sweep, true color, soft top-left key light, subtle contact shadow; 3 angles (full length, tip detail, in-use/clinical optional); ≥ 2000 px long edge; delivered AVIF/WebP via Cloudflare; consistent trim/padding so plates align. Interim: auto-normalize existing cut-outs (trim, pad to 4:5, unify background, soft shadow).
**Factory & people:** real photography only (factory floor, forging, QA bench, packaging); avoid stock "smiling doctor" imagery. Dark scrim for any text over photos.
**Diagrams over illustrations:** line-drawn SVGs with dimension callouts for the craft story and guides.
**Logo:** use the client's existing wordmark as an SVG; single-color Steel-50 on dark, Petrol-600 on light; clear-space = height of the "W".

## 10. Motion language — *measured*

Motion should feel like a **caliper closing**: exact, decelerating, never springy.

| Token | Value | Use |
|---|---|---|
| `fast` 150 ms | color/underline/hover | Micro-feedback |
| `instant` 300 ms *(download.md)* | menus, tabs, tooltips, drawers | Component transitions |
| `slow` 700 ms | section reveals, mask lines | Entrances |
| `story` 1100 ms | hero sequence, pinned steps | Signature moments |
| Easings | entrances `out-expo` · state changes `in-out-quart` | No bounce/elastic/overshoot |
| Distances | 12–32 px translate; mask reveals; tilt ≤ 3° | Small and exact |
| Stagger | 40–80 ms | Lists/indexes |

**Principles:** (1) every effect explains something — hierarchy, sequence, state or position; (2) transform/opacity only; (3) never block input; (4) no autoplay loops or idle motion; (5) hover has a focus equivalent and a touch alternative; (6) reduced motion → static, readable layouts; (7) numbers animate only when they are real data and only once.

**Per-section motion template** (required in every section spec):
| Entry | Scroll | Hover / focus | Transition / state change | Exit | Reduced motion | Touch |
|---|---|---|---|---|---|---|
| what appears, how, when | linked behavior or "none" | feedback | tab/step/filter change | usually none | static equivalent | non-hover alternative |

**Library roles** are defined in PRD §14 (GSAP sequences & scroll, Framer component state, Lenis smooth scroll, CSS for micro hover).

## 11. Responsive principles
Mobile-first; content, not device, decides layout. Breakpoints `640 / 768 / 1024 / 1280 / 1536`. **Re-compose, don't shrink:** mega-menu → sheet, facets → bottom sheet, tables → stacked rows, hero plate repositions below headline, pinned story → stacked steps on touch if scrub performance is poor. Type is fluid via `clamp`. Touch targets ≥ 44 px. `svh` units (not `vh`) so mobile browser chrome doesn't cause jumps. Frame sections follow PRD §9.

## 12. Site vs Admin application
| Property | Website (`data-theme="site"`) | Admin (`data-theme="admin"`) |
|---|---|---|
| Canvas | Steel-50 with Ink-950 dark sections | Steel-50 |
| Sidebar/nav | Transparent header → solid on scroll | **Ink-900 sidebar**, Steel-300 text, Ink-700 active |
| Base type | 16 px / 1.6 | 14 px / 1.45 |
| Radius | 0–4 px (sharp, editorial) | 8 px |
| Density | Generous | Compact (36 px rows/controls) |
| Motion | GSAP + Framer + Lenis | Framer only, 150–300 ms, no smooth-scroll |
| Accent usage | Tungsten ticks, Petrol links | Petrol data hue, Tungsten only for "featured/TC" flags |
| Shared | Palette, Inter Tight, mono for data, focus ring, status semantics, Lucide | ← same |

## 13. Do / Don't
| Do | Don't |
|---|---|
| Use semantic tokens (`bg-surface`, `text-muted`) | Use raw hex or palette steps directly in components |
| Show real dimensions, SKUs, certificate numbers | Invent statistics or filler metrics |
| Keep one primary action per region | Stack three equal CTAs (the original's problem) |
| Let sections differ structurally | Repeat the same card row |
| Keep radius ≤ 12 px | Round everything |
| Provide static fallbacks for motion | Hide content behind scroll animation |
