# Typography Architecture & Fluid Scale System
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P1-02`)

This document establishes the dual-font typography stack and mathematical fluid scales for the public webstore and high-density admin panel.

---

## 1. Dual Font Family Architecture

| Font Family | Variable Weights | Role | Key Characteristics |
|---|---|---|---|
| **Inter Tight** | `300 (Light)`<br>`400 (Regular)`<br>`500 (Medium)`<br>`600 (SemiBold)`<br>`700 (Bold)` | **UI, Headlines, Running Copy** | Condensed letterforms, high x-height, and tight tracking designed for high-density editorial and surgical nomenclature. |
| **JetBrains Mono** | `400 (Regular)`<br>`500 (Medium)`<br>`600 (SemiBold)` | **SKUs, Dimensions, Numbers, Eyebrows** | Fixed-width characters with `tabular-nums` ensuring millimeter measurements and inventory codes align in clean columns. |

### Performance & Privacy Strategy
* **Zero External Calls**: Fonts are self-hosted in `woff2` format via [src/styles/fonts.css](file:///W:/Wrangler/src/styles/fonts.css).
* **Zero Layout Shift (CLS)**: System fallbacks (`ui-sans-serif`, `ui-monospace`) are matched with `font-display: swap` to ensure immediate rendering without Flash of Invisible Text (FOIT).

---

## 2. Public Site Fluid Scale (Responsive Math)

All headline tokens scale smoothly between mobile (`360px` viewport) and wide desktop (`1440px+` viewport) using CSS `clamp()`:

| Token | CSS Formula | Line Height | Tracking | Weight | Role |
|---|---|---|---|---|---|
| `type-display-xl` | `clamp(3rem, 1rem + 7vw, 7.5rem)` | 0.95 | `-0.035em` | 600 | 96svh Homepage Hero Headline |
| `type-display-lg` | `clamp(2.5rem, 1rem + 5vw, 5rem)` | 1.00 | `-0.03em` | 600 | Major Section Openers |
| `type-h1` | `clamp(2.25rem, 1.5rem + 3vw, 3.5rem)` | 1.05 | `-0.025em` | 600 | Category & Product Detail Page Titles |
| `type-h2` | `clamp(1.75rem, 1.25rem + 1.8vw, 2.5rem)` | 1.10 | `-0.02em` | 600 | Subsections & Drawer Headers |
| `type-h3` | `1.375rem (22px)` | 1.25 | `-0.01em` | 600 | Card Titles, Spec Groups |
| `type-lead` | `1.25rem (20px)` | 1.50 | `0` | 300 | Lead Paragraphs (Editorial) |
| `type-body` | `1.00rem (16px)` | 1.60 | `0` | 400 | Standard Body Text (Max 68ch) |
| `type-small` | `0.875rem (14px)` | 1.50 | `0` | 400 | Captions, Disclaimers, Timestamps |
| `type-eyebrow` | `0.8125rem (13px)` *(Mono)* | 1.20 | `+0.08em` | 500 | Uppercase Section Counters `01 / THE RANGE` |

---

## 3. Back-Office Admin High-Density Scale

In the admin panel, information density is maximized for fast scanning of orders, inventory levels, and quotes:

* **Base Grid**: `14px` (`0.875rem`) line-height `1.45`, weight 400.
* **Table Rows**: `13px` / `14px` with `tabular-nums` right-aligned for quantities, prices, and status indicators.
* **KPI Metrics**: `28px` (`1.75rem`) SemiBold (600) with `tabular-nums` and period-over-period delta chips.
* **SKUs & IDs**: Displayed in `JetBrains Mono` for instant visual distinction from product titles.
