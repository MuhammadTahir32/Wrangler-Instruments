# High-Fidelity Design Specification — Admin Panel
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P1-07`)
**Parent PRD:** [`01-PRD.md` (§11.1–§11.3)](file:///W:/Wrangler/01-PRD.md) · **Brand Theme:** [`02-BRAND-THEME.md`](file:///W:/Wrangler/02-BRAND-THEME.md)

---

## 1. Executive Rationale & Direction B ("Bazar" Improved)

During discovery and PRD sign-off (PRD §11.1), two design directions for the back-office administration panel were evaluated:
* **Direction A ("Fusion"):** Dark sidebar, saturated rainbow gradient KPI cards, generic analytics (pageviews, bounce rates).
* **Direction B ("Bazar"):** Clean light work canvas, commerce-native structure (orders, products, inventory, customers), KPI cards with single-hue sparklines, and dense data tables.

**Architecture Decision:** We adopt **Direction B's commerce-native structure** merged with **Direction A's dense operational tables**, while implementing 6 deliberate brand-aligned departures:
1. **Ink-950 Sidebar:** Rather than generic light grey or flat black, the sidebar uses Wrangler's deep industrial steel ink (`#0A1214`), establishing visual harmony with the public site's dark hero and pinned story sections.
2. **8px Controlled Radius:** Eliminating bubbly 24–32px corner curves in favor of crisp 8px radii (`rounded-lg` / `var(--radius-md)`) suitable for high-density enterprise software.
3. **Restrained Data Visualization:** KPI cards utilize single-hue petrol/tungsten sparklines with monochrome delta chips—no distracting multi-color gradient fills.
4. **Strict Semantic Status Pills:** Five strictly governed semantic statuses (Neutral, Pending/Amber, Active/Petrol, Success/Emerald, Danger/Crimson).
5. **B2B Surgical Widgets:** Replacing irrelevant consumer widgets with surgical manufacturing tools: *Quote requests by destination country*, *Most-requested instrument patterns*, *Certificate expiry alarms*, and *Low-stock alerts*.
6. **High-Contrast Metrological Typography:** Primary typography in `Inter Tight` with `tabular-nums` for perfect numeric alignment in tables, and `JetBrains Mono` for all SKUs, batch lot numbers, and tracking IDs.

---

## 2. Global Admin Shell Anatomy (`/admin/*`)

```
┌──────┬────────────────────────────────────────────────────────────────────────────────────────┐
│      │ [Breadcrumb: Admin / Catalog / Products]    [ ⌘K Quick Jump... ]   [🔔 3]  [Dr. Vance ▾]│
│      ├────────────────────────────────────────────────────────────────────────────────────────┤
│      │                                                                                        │
│ INK  │  PAGE CONTENT AREA (bg-[var(--canvas)] #F5F7F7)                                        │
│ SIDE │  Container Max-W: 1600px with 24px (p-6) gutters                                      │
│ BAR  │                                                                                        │
│      │                                                                                        │
│ 260px│                                                                                        │
│      │                                                                                        │
│      │                                                                                        │
│      │                                                                                        │
├──────┴────────────────────────────────────────────────────────────────────────────────────────┤
│ [⚡ Status: All Workers Operational · Supabase DB Sync 12ms · Last Backup: 2 hrs ago]        │
└───────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 2.1 The Ink Navigation Sidebar (Left Column)
* **Width & Surface:** Fixed 260px desktop width (`top-0 h-screen sticky`), surface `bg-[var(--surface-inverse)]` (`#0A1214`), hairline right border `1px solid #1A262A`.
* **Collapsible State:** Can collapse into an icon-only 68px rail via `⌘[` or footer toggle button.
* **Header Block:**
  * Logo mark: `public/brand/wrangler-logo-white.png` (scaled to `160 × 40 px`).
  * Environment Badge: Mono pill in Tungsten Gold (`PROD v1.0`).
* **Navigation Items Structure:**
  1. **Overview**
     * `Dashboard` (Home icon — `/admin/dashboard`)
  2. **Commerce Operations**
     * `Quotes & RFQ` (FileText icon — `/admin/quotes` with real-time pending badge `[ 4 ]`)
     * `Domestic Orders` (Package icon — `/admin/orders` with COD badge `[ 12 ]`)
     * `Customers` (Users icon — `/admin/customers`)
  3. **Catalog Management**
     * `Products` (Layers icon — `/admin/products` — 140 SKUs active)
     * `Categories & Facets` (FolderTree icon — `/admin/categories` — 28 categories)
     * `Media Library` (Image icon — `/admin/media`)
     * `CSV Importer` (UploadCloud icon — `/admin/importer`)
  4. **Stock & Factory**
     * `Inventory & Stock` (Sliders icon — `/admin/inventory`)
     * `Certificates & QA` (ShieldCheck icon — `/admin/certificates`)
  5. **System & Governance**
     * `Store Settings` (Settings icon — `/admin/settings`)
     * `Staff & Roles` (Key icon — `/admin/team`)
     * `Audit Trail` (Activity icon — `/admin/audit`)
* **Item Active / Hover States:**
  * Inactive: `text-[var(--color-steel-300)]` (`#B7C2C5`), hover `bg-[#142024] text-white`.
  * Active: `bg-[var(--color-petrol-800)]` (`#063943`) with a 3px left indicator border in Tungsten Gold (`#D2A93A`), `text-white font-medium`.

### 2.2 Top Header Utility Bar
* **Height & Surface:** 64px height (`h-16`), `bg-white`, bottom border `1px solid var(--border-subtle)` (`#E9EDEE`), `px-6 flex items-center justify-between`.
* **Breadcrumb Navigation:** `.type-body-sm` (`Admin / Commerce / Quotes / RFQ-2026-0849`).
* **Global Command Palette Trigger (`⌘K`):**
  * Visual: Pill input with search icon, placeholder `"Quick jump to SKU, Order, or Staff... (⌘K)"`, shortcut chip `⌘K`.
* **Right Utility Cluster:**
  * Real-Time Notification Bell: Displays unread counter `[ 3 ]` (Supabase Realtime for incoming RFQ & COD orders).
  * System Health Dot: Pulsing green dot (`Database Latency: 14ms`).
  * User Menu Dropdown: Staff Avatar, Name (`Alistair Vance`), Role Tag (`Owner / Full Admin`), TOTP MFA indicator (`🔒 MFA Enabled`).

---

## 3. Executive Dashboard (`/admin/dashboard`)

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ DASHBOARD OVERVIEW                                            [ Date: Last 30 Days ▾ ] │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ ┌────────────────────┐  │
│ │ COD REVENUE (PKR)│ │ ACTIVE COD ORDERS│ │ OPEN RFQ PIPELINE│ │ RFQ CONVERSION     │  │
│ │ PKR 1,480,500    │ │ 48 Orders        │ │ 34 Quotes        │ │ 68.4%              │  │
│ │ [▲ +18.2%] [📈]  │ │ [▲ +6.4%]  [📈]  │ │ [▲ +12.0%] [📈]  │ │ [▼ -1.5%]   [📈]   │  │
│ └──────────────────┘ └──────────────────┘ └──────────────────┘ └────────────────────┘  │
├────────────────────────────────────────┬───────────────────────────────────────────────┤
│ 30-DAY INQUIRY & ORDER TREND           │ GLOBAL RFQ DESTINATION HUBS                   │
│ [ Bar / Line dual trend chart:         │ [ Vector distribution list:                   │
│   Petrol bars = RFQ inquiries,         │   1. United Kingdom     38% (14 Quotes)       │
│   Gold line = COD domestic volume ]    │   2. Germany (EU)       26% (10 Quotes)       │
│                                        │   3. United States      21% ( 8 Quotes)       │
│                                        │   4. UAE / GCC          15% ( 5 Quotes) ]     │
├────────────────────────────────────────┼───────────────────────────────────────────────┤
│ MOST-REQUESTED SURGICAL INSTRUMENTS    │ OPERATIONAL ALERT DESK                        │
│ 1. WR-101-120 Adson Tissue Forceps     │ ⚠️ 1 Certificate Expiring in 45 Days (ISO 14001)│
│ 2. WR-204-145 Metzenbaum Scissors      │ ⚠️ 3 SKUs Below Reorder Point (WR-305-180 TC) │
│ 3. WR-305-180 Mayo-Hegar Needle Holder │ ⏱️ 2 RFQs Approaching 24h SLA Deadline         │
└────────────────────────────────────────┴───────────────────────────────────────────────┘
```

### 3.1 Sparkline KPI Cards Row
* **Card Anatomy:** 4 cards in a flexible grid (`grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5`).
  * Surface: `bg-white`, border `1px solid var(--border-subtle)` (`#E9EDEE`), `rounded-lg p-5`.
  * Metric Eyebrow: `.type-eyebrow` in Steel-600 (`#5A696E`).
  * Core Value: `.type-display-md` in `text-[var(--text-primary)]` (`#0A1214`) with `tabular-nums`.
  * Inline Delta Pill: `bg-emerald-50 text-emerald-700` (`+18.2% vs last month`).
  * Mini SVG Sparkline: Smooth 7-point curve drawn in Petrol-600 with subtle gradient area fill (`h-8 w-24`).

---

## 4. TanStack Data-Table Standard (`/admin/products`, `/admin/orders`)

All data grids across the admin panel share a unified data-table layout powered by TanStack Table:

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ [ 🔍 Filter by name, SKU or code... ]  [ Category: All ▾ ]  [ Status: All ▾ ]  [ ⚙️ Columns ]│
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [x]  IMAGE  SKU         NAME                 CATEGORY  PRICE (PKR)  STOCK  STATUS  ••• │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [ ]  [📷]   WR-101-120  Adson Tissue Forceps Forceps   PKR 1,450    450    ● Live   ⋮  │
│ [ ]  [📷]   WR-204-145  Metzenbaum Curved    Scissors  Quote Only   120    ● Live   ⋮  │
│ [ ]  [📷]   WR-305-180  Mayo-Hegar TC Gold   Needle H. PKR 2,800     12    ⚠️ Low   ⋮  │
│ [ ]  [📷]   WR-601-140  SUSI Scalpel Handle  Knives    PKR   450      0    ✖ OOS    ⋮  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Showing 1 to 25 of 140 instruments                        [ Page 1 of 6 ]  [ < Prev | Next > ]│
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 4.1 Table Layout & Density Specifications
* **Row Height:** 40px compact density (`h-10`), vertical centering, hairline cell divider `1px solid #E9EDEE`.
* **Sticky Table Header:** `bg-[var(--canvas)]` (`#F5F7F7`), `.type-eyebrow` uppercase headers, interactive sort arrows on click (`▲` / `▼`).
* **Zebra Contrast:** Alternating row styling (`bg-white` and `bg-[#FAFBFB]`), row hover transition to `bg-[#F0F5F6]`.
* **Numeric Columns:** Right-aligned with `font-[var(--font-mono)]` and `font-variant-numeric: tabular-nums`.

### 4.2 Status Badge Taxonomy
All status indicators across orders, quotes, and inventory use semantic tokens:
* `● Live / Active / Confirmed`: `bg-emerald-50 text-emerald-700 border-emerald-200`
* `● Pending Review / Under Review`: `bg-amber-50 text-amber-700 border-amber-200`
* `● Draft / Internal`: `bg-slate-100 text-slate-700 border-slate-200`
* `● Dispatched / In Transit`: `bg-sky-50 text-sky-700 border-sky-200`
* `● Low Stock Warning`: `bg-amber-50 text-amber-700 border-amber-200`
* `✖ Cancelled / Out of Stock`: `bg-rose-50 text-rose-700 border-rose-200`

### 4.3 Floating Bulk Actions Bar
When 1 or more row checkboxes are selected, a floating bottom action dock slides up:
* Surface: `bg-[var(--surface-inverse)]` (`#0A1214`), text white, `rounded-lg shadow-2xl p-3 flex items-center justify-between`.
* Display: Mono count: `[ 8 Instruments Selected ]`.
* Actions:
  * `[ Bulk Edit Status ▾ ]`
  * `[ Export Selected to CSV ]`
  * `[ Print Bulk Specimen Barcodes ]`
  * `[ Deselect All ]`

---

## 5. Product Dossier Editor (`/admin/products/[id]`)

### 5.1 Editor Top Header & Action Dock
* **Sticky Save Bar:** Stays anchored at top of page:
  * Left: Instrument title, SKU badge (`WR-101-120`), and `Live / Draft` toggle switch.
  * Right: `[ Discard Changes ]` and `[ Save Changes ]` (Petrol-600 with loading spinner).
  * Dirty State Guard: Prompts confirmation modal if user attempts navigation with unsaved edits.

### 5.2 The 6 Dedicated Tab Dossiers
Organized using accessible Radix Tabs:
1. **Tab 1: General & Classification**
   * Instrument Full Title & URL Slug (Auto-generated with manual override).
   * Primary Category (Select from the 28 authentic categories).
   * Clinical Specialty & Instrument Family tags.
   * Commercial Pricing Mode: Toggle `(•) Wholesale Quote Only (Export)` vs `( ) Public Domestic Price (PKR)`.
   * Minimum Order Quantity (MOQ) and Unit Pack Size.
2. **Tab 2: Technical & Metallurgical Specifications**
   * Raw Material Alloy Dropdown (`German AISI 420 Martensitic`, `AISI 440C`, `AISI 316L`, `Titanium Grade 5`).
   * Hardness Rating (`HRC 48–52`).
   * Total Length in Millimeters & Jaw Working Length.
   * Tip Profile (`1x2 Teeth`, `Cross-Serrated`, `Plain Anatomical`).
   * Joint Type (`Box Joint`, `Screw Lock`, `Spring Action`).
   * Autoclave Longevity Cycles (`500+ Cycles at 134°C`).
3. **Tab 3: Variants & Inventory Controls**
   * Variant Matrix: Length variations (e.g. `120mm`, `140mm`, `160mm`).
   * Current Stock On-Hand (Numeric ledger).
   * Reserved Stock (Allocated to pending COD orders).
   * Safety Reorder Point (Triggers dashboard low-stock alert).
4. **Tab 4: Media Stage & Specimen Photography**
   * Drag-and-drop file upload with live 4:5 aspect ratio cropping tool.
   * Drag-and-drop thumbnail reordering for gallery display order.
   * Mandatory Alt-Text validation input per image (e.g. *"Adson Forceps 120mm 1x2 teeth macro tip view"*).
5. **Tab 5: Compliance Documents & Certificates**
   * Certificate link multi-selector (`ISO 13485:2016`, `CE MDR 2017/745 Class Ir`, `FDA 510(k)`).
   * Downloadable IFU & Sterilization PDF attachment picker.
6. **Tab 6: Search Engine Optimization (SEO)**
   * Meta Title (60 chars preview with Google snippet simulator).
   * Meta Description (155 chars preview).
   * Structured Data Schema JSON preview (`MedicalDevice` schema).

---

## 6. Domestic COD Order Operational Panel (`/admin/orders/[id]`)

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ ORDER #ORD-2026-1142                                      [ Status: Dispatched ▾ ]     │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ ORDER TIMELINE:                                                                        │
│ [● 10:14 AM Order Placed] ➔ [● 11:30 AM Confirmed] ➔ [● 02:45 PM Dispatched] ➔ [○ COD]│
├────────────────────────────────────────┬───────────────────────────────────────────────┤
│ ORDERED INSTRUMENTS (3 Units)          │ DOMESTIC CASH ON DELIVERY (COD) PANEL         │
│ • WR-101-120 Adson Forceps (2x) PKR 2,900 Courier Partner:  [ Leopard Courier Express ▾ ]│
│ • WR-204-145 Metzenbaum   (1x) PKR 1,750 Tracking Consign.: [ LEOP-849201948PK        ]│
│ Subtotal:                   PKR 4,650  Courier Link:      [ Track on Leopard Portal ↗ ]│
│ Zone 1 Courier Delivery Fee:PKR   350  Expected Delivery: [ 2026-10-09 (Tomorrow)     ]│
│ ─────────────────────────────────────  ─────────────────────────────────────────────── │
│ TOTAL CASH TO COLLECT:      PKR 5,000  CASH RECONCILIATION & SETTLEMENT:               │
│                                        Cash Status:       ( ) Pending Collection       │
│ RECIPIENT INFORMATION:                 (•) Collected by Rider (Leopard)                │
│ Dr. Tariq Mahmood                      ( ) Remitted to Wrangler Habib Metro Bank       │
│ Suite 4, SurgiCenter, Jail Road, Lahore                                                │
│ Mobile: +92 300 1234567                [ PRINT OFFICIAL COURIER PACKING SLIP PDF ]     │
└────────────────────────────────────────┴───────────────────────────────────────────────┘
```

### 6.1 Operational Courier Integrations
* Support for Pakistan courier tracking formats:
  * **Leopard Courier Express:** Tracking format auto-detects and generates direct link.
  * **TCS Express:** Direct API tracking query and consignment label print.
  * **Trax Logistics:** COD automated remittance batch tracker.
* **Cash Reconciliation Workflow:**
  * Status 1: `Pending Courier Pickup`.
  * Status 2: `In Transit with Rider`.
  * Status 3: `Cash Collected from Clinic / Doctor`.
  * Status 4: `Remitted to Bank Account` (Logs settlement transaction reference).

---

## 7. Quote Pipeline & RFQ Editor (`/admin/quotes/[id]`)

### 7.1 Pipeline View (Kanban / Table Toggle)
* **Kanban Columns:**
  1. `New Submissions` (Within 24h SLA window).
  2. `Engineering & Metallurgy Review` (Sialkot factory estimating forge tooling).
  3. `Proforma Issued` (Awaiting buyer purchase order).
  4. `Order Confirmed & In Production`.
  5. `Completed & Exported`.

### 7.2 Quote Dossier Line-Item Pricing Tool
* Allows the export director to input custom pricing for wholesale inquiries:
  * Quantity: `500 units`.
  * Unit Base Cost (Production): `$ 4.20`.
  * Custom Laser-Etch Surcharge: `$ 0.35 / unit`.
  * Quoted Unit Price: `$ 6.50 FOB Sialkot`.
  * Currency Selector: `USD ($)`, `EUR (€)`, `GBP (£)`.
* **Proforma PDF Generator:**
  * One-click trigger generates an official branded **Proforma Invoice PDF** featuring Wrangler's ISO registration seals, NTN/STRN tax numbers, and Sialkot Chamber of Commerce credentials.
* **Export Communications Bridge:**
  * Built-in message thread with buyer, with an instant `[ Forward to WhatsApp ]` action.

---

## 8. Keyboard Shortcuts & Safety Protocols

| Shortcut | Action | Scope |
|---|---|---|
| `⌘ + K` | Open Universal Search & Command Palette | Global Admin |
| `g + d` | Jump to Dashboard | Global Admin |
| `g + p` | Jump to Products Catalog | Global Admin |
| `g + o` | Jump to Domestic Orders | Global Admin |
| `g + q` | Jump to Quotes & RFQs | Global Admin |
| `⌘ + S` | Save Active Form (with validation) | Edit Pages |
| `⌘ + [` | Toggle Sidebar (Expanded / Compact) | Global Admin |
| `?` | Open Keyboard Shortcut Cheat Sheet | Modal Overlay |

* **Destructive Deletion Safeguard:** To delete an instrument SKU or void an order, the staff member must type the exact item code (e.g. `DELETE WR-101-120`) in a modal confirmation box.
* **Optimistic UI with 6-Second Undo:** Status transitions and minor updates apply immediately with a floating toast notification containing an `[ Undo ]` button.
