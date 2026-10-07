# High-Fidelity Design Specification — Homepage (8 Calibrated Frames)
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P1-05`)

This document establishes the pixel-exact visual design, design token bindings, typography classes, spacing rules, and interactive states for the 8 sections of the Homepage.

---

## Section 01: Hero Frame — *"Precision, Forged in Sialkot"*

| Attribute | Desktop Specification (≥ 1024px) | Mobile Adaptation (< 768px) |
|---|---|---|
| **Height** | `height: var(--section-h)` (`96svh`), `min-height: 48rem` | Stacked content height, `min-height: 100svh` |
| **Surface & Tone** | `bg-[var(--surface-inverse)]` (`#0A1214` Ink-950) | Same, directional dark radial scrim |
| **Grid / Layout** | 12-column asymmetric split: Columns 1–7 (Copy), 8–12 (Hero Plate) | 1-column vertical stack (Headline ➔ Plate ➔ CTAs) |
| **Logo Used** | `public/brand/wrangler-logo-white.png` (250 × 80 px) | Same, scaled to `140 × 45 px` in header |
| **Eyebrow Label** | `.type-eyebrow` in `text-[var(--color-tungsten-400)]` (`#D2A93A`): `01 / SIALKOT, PAKISTAN` | Same, centered or left-aligned |
| **Display Headline** | `.type-display-xl` in `text-[var(--text-inverse)]` (`#F5F7F7`): *"Precision Instruments, Forged for Global Surgery."* | `.type-h1` scaled down via CSS clamp |
| **Body Paragraph** | `.type-lead` in `text-[var(--color-steel-300)]` (`#B7C2C5`): 3 lines max, 54ch width | `.type-body` in `#D6DDDF` |
| **Primary CTA** | `btn-primary` (Petrol-600 `#0B6272`, white text, 48px height): *"Request a Quotation"* | Full-width button, 48px touch primary |
| **Secondary CTA** | `btn-inverse` (Steel-50 `#F5F7F7`, ink text, 48px height): *"Browse Catalog"* | Full-width button |
| **Hero Specimen Plate**| 4:5 vertical plate (`480 × 600 px`), Metzenbaum Curved Scissors, hairline steel border (`#27363B`), millimeter dimension ticks (`145 mm · 5.7 in`) | Centered plate (`280 × 350 px`), dimension callout below |
| **4svh Preview Peek** | Hairline border-top (`#27363B`) with rolling trust ticker: `ISO 13485:2016` · `CE MDR CLASS Ir` · `UKCA COMPLIANT` · `FDA LISTED` | Static 4-badge flex strip |

---

## Section 02: The Range — *Typographic Index & Specimen Preview*

| Attribute | Specification |
|---|---|
| **Height & Surface** | `96svh` on desktop / Content flow on mobile. Surface: `bg-[var(--canvas)]` (`#F5F7F7` Steel-50). |
| **Section Header** | `.type-eyebrow`: `02 / THE RANGE` (Steel-600 `#5A696E`). Title: `.type-display-lg`: *"28 Clinical Categories"* |
| **Index List Grid** | 2-column typographic list of the 28 authentic categories with zero-padded numerals (`01. BIOPSY INSTRUMENTS`, `10. FORCEPS`). |
| **Row Anatomy** | 56px height, 1px bottom border (`#E9EDEE`), category name in `type-h3` (weight 600), right-aligned SKU count in mono (`[05 SKUs]`). |
| **Hover Interaction** | Row hover: background transitions to pure white (`#FFFFFF`) with 1px shadow raise; category text shifts to Petrol-600 (`#0B6272`). Floating `240 × 300 px` specimen plate crossfades to that category's hero instrument. |
| **Mobile Behavior** | Renders as horizontal snap carousel of 28 category plate cards with title and count. |

---

## Section 03: Triple-Forged Craft — *Pinned Metallurgy Story*

| Attribute | Specification |
|---|---|
| **Height & Surface** | Pinned viewport `96svh` with 4 scrub steps (Total scroll distance: `240svh`). Surface: Ink-950 (`#0A1214`). |
| **Step 1 (Alloy)** | German AISI 420 High-Carbon Martensitic Stainless Steel — raw billet metallurgy callout. |
| **Step 2 (Forging)** | Triple-forged drop die hot stamping at 1,150°C — grain alignment visualization. |
| **Step 3 (Finishing)** | Hand-serration filing and micro-tolerance joint alignment by master Sialkot artisans. |
| **Step 4 (Passivation)** | Ultrasonic cleaning, chemical nitric passivation, and optical comparator QA. |
| **Ruler Indicator** | Vertical calibrated ruler line on left edge draws progress ticks as user scrolls. |
| **Static / Reduced Motion** | Stacked 4-card static layout for users with `prefers-reduced-motion: reduce`. |

---

## Section 04: Evidence & Trust — *Verifiable Certificates Wall*

| Attribute | Specification |
|---|---|
| **Height & Surface** | `96svh` on desktop. Surface: Sunken Steel-100 (`#E9EDEE`). |
| **Section Header** | `04 / VERIFIABLE COMPLIANCE` — *"Audited Quality, Documented by Law."* |
| **Card Matrix** | 6 ID-badge cards in a 3×2 grid: `ISO 13485:2016`, `CE MDR (EU 2017/745)`, `UKCA Regulations`, `US FDA Listing`, `ISO 14001`, `EC REP Mandate`. |
| **Card Anatomy** | Hairline border (`#D6DDDF`), white surface (`#FFFFFF`), issuing body badge (e.g. TÜV / BSI), certificate number in mono (`MD-782910-PK`), active green status pill (`● Active Valid to 2027`), and `"View Document PDF →"` link. |

---

## Section 05: Solutions Comparison Lanes

| Attribute | Specification |
|---|---|
| **Height & Surface** | `96svh` on desktop. Surface: Pure White (`#FFFFFF`). |
| **Tab Controls** | 3 animated tab pills: **[ 1. Single-Use (SUSI) ]**, **[ 2. Triple-Forged Reusable ]**, **[ 3. Cantabra Electrosurgical ]**. |
| **Comparison Matrix** | 2-column split: Left shows high-res instrument plate; right displays technical comparison table (Steel alloy, sterilization cycles, reprocessing cost, clinical indication, CE device class). |

---

## Section 06: Private Label & Global Export Map

| Attribute | Specification |
|---|---|
| **Height & Surface** | `96svh` on desktop. Surface: Ink-900 (`#111B1E`). |
| **Interactive Map** | Minimalist vector world map with Sialkot origin node (`32.49° N, 74.52° E`) glowing in Tungsten Gold (`#D2A93A`). |
| **Export Flight Arcs** | Animated SVG stroke lines extending from Sialkot to London Heathrow (UK), Frankfurt (EU), Dubai (ME), and New York (US). |
| **OEM Capability Rail** | 4-step private-label workflow: Custom laser-etching ➔ Cleanroom pouching ➔ Barcode UDI labeling ➔ Export container logistics. |

---

## Section 07: Resources & Clinical Guides

| Attribute | Specification |
|---|---|
| **Height & Surface** | Natural flow (`section-flow`, auto height). Surface: Canvas (`#F5F7F7`). |
| **Card Grid** | 3 editorial article cards: *How Electrosurgery Works*, *Care & Sterilization Guide*, *Types of Surgical Instruments*. |
| **Card Anatomy** | 16:9 thumbnail image, reading time badge in mono (`5 MIN READ`), clinical headline in `type-h3`, 2-line excerpt, link arrow. |

---

## Section 08: Rapid RFQ Conversion Strip & Dual Footer

| Attribute | Specification |
|---|---|
| **Surface** | Petrol-700 (`#084E5B`) conversion band leading into Ink-950 (`#0A1214`) dual-location footer. |
| **Conversion Strip** | Single-line fast quote request input: `[ Enter your email & instrument requirement... ]` + `[ Start RFQ → ]`. |
| **Dual Locations** | **Factory & Forge**: Sambrial Road, Sialkot, Pakistan · **Corporate Office**: Gulberg III, Lahore, Pakistan. |
| **Legal Strip** | Copyright © 2026 Wrangler Surgical Instruments · Privacy Policy · Terms of Supply · Verifiable Certificates. |
