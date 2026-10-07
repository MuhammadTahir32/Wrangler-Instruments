# Structural Wireframes & Layout Blueprints
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P1-04`)

This document defines the structural wireframe layouts, ASCII blueprints, viewport behavior (96svh frame vs flow), responsive adaptations, and interaction contracts across the 5 primary views.

---

## 1. Homepage Wireframe — *8 Calibrated Frames (@96svh)*

Every major section occupies a `96svh` viewport frame on desktop with a `4svh` bottom preview peek indicating content below.

### Section 01: Hero (96svh Desktop / Stacked Mobile)
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [Navbar: Official Logo]   Products▾  Solutions  Quality  Company  [⌘K] [RFQ(2)] │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  01 / PRECISION FORGED IN SIALKOT                                           │
│                                                                             │
│  Surgical Instruments                              ┌─────────────────────┐  │
│  Calibrated to Exacting                            │  [4:5 HERO PLATE]   │  │
│  Clinical Tolerances.                              │                     │  │
│                                                    │  Metzenbaum Curved  │  │
│  Over 758 hospital-grade instruments               │  Triple-Forged      │  │
│  manufactured for UK, EU, and global               │  ├── 145 mm ──────┤ │  │
│  surgical procurement.                             │  └── 5.7 in ──────┘ │  │
│                                                    └─────────────────────┘  │
│  [ Browse Instruments ]   [ Request a Quote → ]                             │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│ 4svh Peek: ─── ISO 13485:2016 ─── CE MDR CLASS Ir ─── UKCA ─── FDA LISTED ──│
└─────────────────────────────────────────────────────────────────────────────┘
```

### Section 02: The Range (96svh Typographic Index)
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 02 / THE RANGE                          [ 28 Surgical Categories · 140 SKUs ]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  01. BIOPSY INSTRUMENTS          [05 SKUs]   │   [HOVER PREVIEW PLATE]      │
│  02. CURETTES                    [05 SKUs]   │   Floating cursor-follow     │
│  03. EXTRACTORS                  [05 SKUs]   │   plate crossfades to        │
│  04. FORCEPS (TISSUE & CLAMP)    [05 SKUs] ◄─┼── instrument photo           │
│  05. NEEDLE HOLDERS              [05 SKUs]   │   as mouse hovers            │
│  06. SCISSORS & SHEARS           [05 SKUs]   │   category row.              │
│  07. RETRACTORS                  [05 SKUs]   │                              │
│  ... [View All 28 Categories in Full Index →]│                              │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Section 03: Triple-Forged Craft (Pinned Scrub 96svh × 4 Steps)
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 03 / METALLURGY & CRAFT                               [ Step 2 of 4 : FORGE ]│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [ STEP PROGRESS RULER ]                                                    │
│  ├── 01. ALLOY SELECTION (German AISI 420 Stainless Steel)                  │
│  ├── 02. DROP FORGING    (Triple-hammered hot die forging at 1,150°C)       │
│  ├── 03. ARTISAN FINISH  (Hand-serration filing & precision alignment)     │
│  └── 04. OPTICAL QA      (Micrometer tolerance verification & passivation)  │
│                                                                             │
│  * Scroll physically scrubs the central instrument plate while the active   │
│    forging step text and highlight callout crossfade.                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Catalog & Listing Wireframe (`/products` & `/categories/$slug`)

Supports two distinct view modes: **Visual Plate Grid** and **Procurement Table Mode**.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ Breadcrumb: Home / Products / Forceps                     [758 Instruments] │
│ Category Title: Forceps (Tissue, Dressing & Hemostatic)                     │
├─────────────────────────────────────────────────────────────────────────────┤
│ [Search SKUs or Name...]  [Sort: Relevance▾]  [View: ■ Grid | ≡ Table]      │
├──────────────────┬──────────────────────────────────────────────────────────┤
│ 11-FACET RAIL    │ [Active Chips: Straight ✕] [German Steel ✕] [Clear All]  │
│                  ├──────────────────────────────────────────────────────────┤
│ ▾ Category (28)  │ ┌──────────────────┐ ┌──────────────────┐ ┌────────────┐ │
│ ▾ Family         │ │ [4:5 PLATE]      │ │ [4:5 PLATE]      │ │[4:5 PLATE] │ │
│ ▾ Application    │ │                  │ │                  │ │            │ │
│ ▾ Size (mm/in)   │ │ WR-101-120       │ │ WR-101-140       │ │WR-512-200  │ │
│ ▾ Style          │ │ Adson Forceps    │ │ Adson Micro      │ │Cantabra    │ │
│ ▾ Tip Style      │ │ 120mm · 1x2 Teeth│ │ 140mm · Plain    │ │200mm Bipol │ │
│ ▾ Tip Type       │ │ [Add to Quote +] │ │ [Add to Quote +] │ │[Add Quote] │ │
│ ▾ Grade          │ └──────────────────┘ └──────────────────┘ └────────────┘ │
│ ▾ Material       │                                                          │
│ ▾ Sterility      │ [ 1 ]  [ 2 ]  [ 3 ]  ...  [ 32 ]  [ Next Page → ]        │
└──────────────────┴──────────────────────────────────────────────────────────┘
```

### Procurement Table Mode (High-Density Multi-SKU Sourcing)
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ SKU        NAME                   LENGTH  GRADE     STERILE   MOQ  QTY  ADD │
├─────────────────────────────────────────────────────────────────────────────┤
│ WR-101-120 Adson Tissue Forceps   120 mm  Surgical  Non-Ster    1 [ 5] [ + ]│
│ WR-204-145 Metzenbaum Curved      145 mm  Triple-F  Non-Ster   10 [20] [ + ]│
│ WR-305-180 Mayo-Hegar TC Gold     180 mm  Superior  Non-Ster    1 [ 2] [ + ]│
│ WR-601-140 SUSI Single-Use Scalp  140 mm  Disp-SUSI Sterile    10 [50] [ + ]│
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Product Detail Page (PDP) Wireframe (`/products/$slug`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ Breadcrumb: Home / Products / Forceps / Adson Tissue Forceps 120mm          │
├──────────────────────────────────────┬──────────────────────────────────────┤
│                                      │ WR-101-120                           │
│  ┌────────────────────────────────┐  │ Adson Tissue Forceps 120mm           │
│  │                                │  │ 1x2 Teeth · German Stainless Steel   │
│  │      [4:5 SPECIMEN PLATE]      │  │                                      │
│  │                                │  │ Price: Quote Only (Export Wholesale) │
│  │   Interactive Pan & Zoom       │  │                                      │
│  │                                │  │ [ Add to Quote Basket ] (Primary)    │
│  │   ├── 120 mm ────────────────┤ │  │ [ Request Sample ]  [ WhatsApp ]     │
│  │   └── 4.75 in ───────────────┘ │  ├──────────────────────────────────────┤
│  └────────────────────────────────┘  │ CLINICAL SPECIFICATIONS              │
│  Thumbnails:                         │ Length:    120 mm (4.75 in)          │
│  [Plate] [Macro Tip] [Curvature]     │ Alloy:     AISI 420 German Stainless │
│                                      │ Tip:       1x2 Delicate Teeth        │
│                                      │ Sterility: Non-sterile (Autoclave)   │
├──────────────────────────────────────┴──────────────────────────────────────┤
│ TABS: [ Full Specification ] [ Regulatory & Certs ] [ IFU & Sterilization ] │
│ ├── Verified Certificate: ISO 13485:2016 (Registration #MD-782910-PK)       │
│ └── CE Marking: EU MDR 2017/745 Class Ir Reusable Surgical Tool             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Quote Builder Wireframe (`/quote`)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ REQUEST FOR QUOTATION (RFQ)                               [ Reference Basket ]│
├─────────────────────────────────────────────────────────────────────────────┤
│ 1. SELECTED INSTRUMENTS                                                     │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ WR-101-120  Adson Forceps 120mm   Qty: [ 50 ]  Notes: [Custom logo etch]│ │
│ │ WR-204-145  Metzenbaum Scissors   Qty: [100 ]  Notes: [Standard sterile]│ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│ 2. PROCUREMENT & SHIPPING REQUIREMENTS                                      │
│ Buyer Type:  (•) Hospital / Clinic  ( ) Distributor  ( ) OEM Private Label  │
│ Company:     [ St. Jude Medical Supply Ltd                         ]        │
│ Contact:     [ Dr. Alistair Vance          ] Email: [ a.vance@stjude.co.uk] │
│ Country:     [ United Kingdom ▾            ] Port:  [ Port of London      ] │
│ Incoterm:    [ FOB Sialkot / Karachi ▾     ] Target Date: [ 2026-12-01    ] │
│                                                                             │
│ 3. BLUEPRINTS & ARTWORK UPLOAD (Optional, Max 10MB)                         │
│ ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐ │
│   Drag & drop private label packaging specs or PDF drawings here            │
│ └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘ │
│                                                                             │
│ [x] Cloudflare Turnstile Verification                                       │
│ [ SUBMIT OFFICIAL RFQ → ]  (Response guaranteed within 24 business hours)   │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Domestic COD Checkout Wireframe (`/checkout`)

Activated **only** when all line items are marked `public` price and delivery address is within Pakistan.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ CASH ON DELIVERY CHECKOUT (PAKISTAN DOMESTIC)                               │
├─────────────────────────────────────────────────────────────────────────────┤
│ ▾ 1. CONTACT INFORMATION                                                    │
│ Full Name:       [ Dr. Tariq Mahmood                      ]                 │
│ Mobile Number:   [ +92 300 1234567 ] (SMS verification code sent on submit) │
│ Email Address:   [ tariq.clinic@gmail.com                 ]                 │
│                                                                             │
│ ▾ 2. DELIVERY ADDRESS & COURIER ZONE                                        │
│ Province:        [ Punjab ▾           ] City: [ Lahore ▾                  ] │
│ Delivery Zone:   Zone 1 (Major City) — Courier Delivery Fee: PKR 350        │
│ Street Address:  [ Suite 4, SurgiCenter, Jail Road, Lahore                ] │
│ Delivery Notes:  [ Call before delivery between 2pm - 6pm                 ] │
│                                                                             │
│ ▾ 3. ORDER SUMMARY & CASH COLLECTION TERMS                                  │
│ Items Subtotal:  PKR 4,650 (3 Instruments)                                  │
│ Courier Shipping:PKR   350                                                  │
│ TOTAL PAYABLE:   PKR 5,000 (Payable in Cash upon Courier Delivery)          │
│                                                                             │
│ [ PLACE CASH ON DELIVERY ORDER → ]                                          │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Mobile Viewport Adaptations (< 768px)

1. **Header**: Collapses into a full-height slide drawer with accordions for the 28 categories.
2. **Catalog Listing**: Left facet rail collapses into a floating bottom button `Filters (3)` which opens an accessible modal bottom sheet.
3. **PDP Sticky Action Bar**: Fixed bottom bar with `Add to Quote` button and instrument SKU always visible while scrolling long spec tables.
4. **Hero Frame**: Maintains `96svh` frame on mobile with headline and plate stacked vertically.
