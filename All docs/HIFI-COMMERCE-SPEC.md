# High-Fidelity Design Specification — Catalog & Commerce
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P1-06`)
**Parent Wireframes:** [`WIREFRAMES.md`](file:///W:/Wrangler/WIREFRAMES.md) · **Brand Theme:** [`02-BRAND-THEME.md`](file:///W:/Wrangler/02-BRAND-THEME.md)

---

## 1. Executive Summary & Design Rationale

While the homepage establishes brand pedigree and surgical metallurgy, the **Catalog and Commerce** surfaces are the functional transaction engine of Wrangler Surgical Instruments. These interfaces cater to two radically distinct user profiles:
1. **Global Institutional Procurement Officers & Medical Distributors (UK, EU, US, Middle East):** Searching for high-volume surgical instruments, requiring precise dimensional tolerances, material certifications, Incoterms 2020 delivery terms, and custom laser-etched OEM private-label quote requests (RFQ).
2. **Domestic Pakistani Surgeons & Private Clinic Buyers:** Purchasing standard reusable or single-use surgical instruments in low quantities with domestic currency settlement and transparent Cash on Delivery (COD).

To bridge these requirements without visual clutter, the interface uses clean surgical lines, high-contrast typography, hairline precision borders, and explicit token bindings.

---

## 2. Catalog Listing Surface (`/products` & `/categories/[slug]`)

### 2.1 Viewport Anatomy & Grid Layout
* **Container:** Maximum content width `var(--page-max-w)` (`1440px`), padding `px-4 sm:px-6 lg:px-8`.
* **Layout Structure:** 2-column layout on desktop (≥1024px):
  * **Left Column:** Fixed-width 280px sticky facet sidebar (`top-24 max-h-[calc(100vh-6rem)] overflow-y-auto`).
  * **Right Column:** Flexible data grid / table with contextual filter chips and sorting header.
* **Background Surface:** `bg-[var(--canvas)]` (`#F5F7F7` Steel-50).

### 2.2 Header & Controls Bar
```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ Breadcrumb: Home / Products / Forceps                                  [758 Instruments]│
│ Category Heading: Forceps (Tissue, Hemostatic & Dressing)                              │
│ Lead Description: Precision-forged German stainless steel forceps with micro-milled...  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ [ 🔍 Search SKU or instrument... ]   [ Sort By: Relevance ▾ ]   [ View: ■ Grid | ≡ Table ]│
└────────────────────────────────────────────────────────────────────────────────────────┘
```
* **Search Input:** 44px height, `bg-white`, border `1px solid var(--border-subtle)` (`#D6DDDF`), focus ring `2px solid var(--color-petrol-600)` (`#0B6272`), placeholder in mono `text-[var(--text-muted)]`.
* **Sort Dropdown:** Options: `Relevance`, `Catalog SKU (A–Z)`, `Length (Ascending)`, `Length (Descending)`, `Grade (Premium First)`.
* **View Mode Switcher:** Toggle pill button with 2 states:
  * `Visual Plate Grid`: Default for clinicians browsing anatomical profiles.
  * `Procurement Table`: Optimized for purchasing officers ordering 10+ SKUs simultaneously.

---

### 2.3 Visual Plate Grid Mode (4:5 Specimen Cards)
Each product card is calibrated to physical specimen photography standards:
* **Card Surface:** `bg-white`, border `1px solid var(--border-subtle)` (`#E9EDEE`), border-radius `var(--radius-sm)` (`2px`), subtle box shadow on hover `0 4px 16px -2px rgba(10,18,20,0.06)`.
* **Aspect Ratio:** Strictly 4:5 (`aspect-[4/5]`), matching studio photography standards.
* **Card Anatomy:**
  1. **Top Badge Bar:** Left: Grade pill (`Triple-Forged` in Petrol-700 / `SUSI` in Tungsten Gold). Right: CE / ISO mini-tag (`MDR Ir`).
  2. **Specimen Image Container:** Pure isolated specimen photograph on neutral grey canvas (`#F0F3F4`), with interactive micro-pan on hover.
  3. **Dimension Calibrator Line:** Hairline rule at bottom of plate image displaying calibrated millimeter length: `├── 145 mm (5.7 in) ──┤` in mono font (`JetBrains Mono`, 11px, `text-[var(--text-muted)]`).
  4. **Product Metadata Block:**
     * **SKU Code:** `.type-mono-sm` in `text-[var(--color-petrol-700)]` (`#084E5B`): `WR-101-120`.
     * **Product Name:** `.type-h4` in `text-[var(--text-primary)]` (`#0A1214`), 2-line clamp.
     * **Core Spec Pill:** `1x2 Delicate Teeth · German AISI 420`.
  5. **Action Bar:**
     * **Export / Quote Item:** Primary button `[ Add to RFQ + ]` (40px height, `bg-[var(--color-petrol-600)]`, hover `bg-[var(--color-petrol-700)]`).
     * **Domestic Item (If COD eligible):** Displays unit price `PKR 1,450` with secondary `[ Quick Buy ]` icon.

---

### 2.4 Procurement Table Mode (High-Density Multi-SKU Sourcing)
Engineered for hospital supply chains submitting tender bills of quantities:
* **Table Wrapper:** Responsive scroll container with sticky header row.
* **Row Height:** 44px compact density, alternating row striping `bg-white` and `bg-[var(--canvas)]`.
* **Columns Structure:**
  1. `[x]` **Checkbox**: Bulk line-item selection for batch quoting.
  2. **Plate Thumbnail:** `36 × 45 px` miniature specimen preview with hover tooltip zoom.
  3. **SKU:** JetBrains Mono, weight 600, link to PDP (`WR-101-120`).
  4. **Instrument Name & Tip:** `Adson Tissue Forceps — 1x2 Teeth`.
  5. **Length:** `120 mm / 4.75 in` (right-aligned mono).
  6. **Alloy / Grade:** `AISI 420 / Surgical`.
  7. **Sterility:** `Non-Sterile (Autoclavable)`.
  8. **MOQ:** `10 Units`.
  9. **Quantity Spinner:** `[ - ] [ 50 ] [ + ]` (32px height, numeric keyboard).
  10. **Action Button:** Compact icon button `[ + Add to RFQ ]`.
* **Sticky Bulk Action Bar:** Slides up from bottom viewport when ≥1 checkbox is selected:
  * Display: *"3 items selected (140 units total)"*.
  * Action: Primary button `[ Add Selected SKUs to Quote Basket → ]`.

---

### 2.5 11-Facet Rail & Mobile Filter Drawer
* **Desktop Rail:** Accordion facet groups with badge counters:
  1. **Category** (28 authentic surgical categories).
  2. **Clinical Specialty** (General, Cardiovascular, ENT, Orthopedic, Ophthalmic, Neuro, Dental, Gynecological).
  3. **Instrument Family** (Scissors, Forceps, Retractors, Needle Holders, Clamps, Curettes, etc.).
  4. **Length Range** (Dual-thumb range slider from `80 mm` to `360 mm` with instant text sync).
  5. **Curvature / Profile** (Straight, Curved, Angled, Bayonet, Strongly Curved).
  6. **Tip Configuration** (Blunt/Blunt, Sharp/Blunt, Sharp/Sharp, 1x2 Teeth, Multi-Toothed, Serrated).
  7. **Tip Material** (Tungsten Carbide Inserts, Diamond Dusted, Titanium Coated, Standard Stainless).
  8. **Metallurgy / Steel Grade** (German AISI 420, AISI 440C, AISI 316L, 17-4 PH).
  9. **Sterility & Reprocessing** (Reusable Autoclavable, Single-Use Gamma Sterile SUSI).
  10. **Regulatory Marks** (CE MDR Class Ir, CE Class I, US FDA 510(k) Exempt, UKCA).
  11. **Procurement Channel** (Wholesale Export RFQ, Domestic Pakistan COD).
* **Active Filter Chips:** Displayed directly above the grid with an animated entry:
  * Visual: Pill badge with subtle border, label name, and `✕` remove button.
  * Action: Single-click `Clear All Filters` button.
* **Mobile Adaptation (< 1024px):**
  * Left sidebar collapses into a floating bottom pill button: `[ ⚡ Filter Instruments (3) ]`.
  * Tapping opens a full-height accessible bottom sheet (`vaul` drawer primitive) with clear-all and instant result count preview (`Show 42 Results`).

---

## 3. Product Detail Page (PDP) (`/products/[slug]`)

### 3.1 Above-the-Fold Layout (Dual Column Architecture)
Desktop layout splits into two calibrated 50/50 columns:
* **Left Column (Specimen Media Stage):**
  * Primary Specimen Plate: High-resolution container (`640 × 800 px`, 4:5 ratio).
  * **Interactive Optical Zoom:** Cursor hover triggers a 2.5× optical loupe magnifier simulating inspection under surgical theatre lamps.
  * **Dimension Overlay:** SVG calibrated ruler tick marks along the left and bottom axis indicating exact instrument length and jaw span.
  * **Multi-Angle Gallery Thumbnails:** 4 specimen angles below the main plate:
    1. Full dorsal view (Overall balance).
    2. Macro tip close-up (10× magnification of serrations or 1x2 teeth).
    3. Profile / Curvature view (Box joint / screw hinge alignment).
    4. Handle & ratchet grip (Ergonomic knurling or gold-ring finger loops).
* **Right Column (Commercial & Clinical Dossier):**
  * **Breadcrumbs:** `Home / Products / Forceps / Adson Forceps 120mm`.
  * **Instrument Title:** `.type-h1` (`Inter Tight`, 32px, bold): `Adson Tissue Forceps`.
  * **Primary Subtitle:** `.type-body` (`120 mm · 1x2 Micro-Teeth · German Martensitic Steel`).
  * **Regulatory Trust Pill Bar:**
    * `● CE MDR Class Ir Reusable` (Petrol badge).
    * `● ISO 13485:2016 Certified` (Steel badge).
    * `● German DIN EN ISO 7153-1 Steel` (Tungsten badge).
  * **Pricing & Procurement Decision Box:**
    * **Track A: Global Export Procurement (Default)**
      * Price displayed as: `"Wholesale Export: Request Quotation (RFQ)"`.
      * Minimum Order Quantity (MOQ): `10 units` (Private label available from 50 units).
      * Quantity selector input (`[ 100 ] units`).
      * Primary CTA: `[ Add to Quote Basket ]` (Petrol-600, 48px, full width).
      * Secondary CTA: `[ Request Direct Sample via WhatsApp ]`.
    * **Track B: Domestic Pakistan Order (If SKU enabled)**
      * Price displayed as: `PKR 1,450 / unit (Inclusive of Sales Tax)`.
      * Domestic Stock Status: `● In Stock (Dispatches within 24h from Lahore/Sialkot)`.
      * Action: `[ Buy via Cash on Delivery ]` (Tungsten Gold-500 accent).

---

### 3.2 Technical Specification Matrix & Tabbed Dossier
Located directly below the primary fold, organized into 3 technical tabs:
```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ Tabs: [ 1. Metallurgical Specifications ] [ 2. Regulatory & QA ] [ 3. IFU & Care ]     │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ Parameter                 Standard Specification               Tolerance / Reference  │
│ ────────────────────────────────────────────────────────────────────────────────────── │
│ Catalog SKU               WR-101-120                           Wrangler Master Index   │
│ Total Length              120 mm (4.72 in)                     ± 0.5 mm                │
│ Raw Material              German AISI 420 Stainless Steel      DIN EN ISO 7153-1       │
│ Hardness Rating           HRC 48 – 52                          Rockwell C Scale        │
│ Tip Configuration         1 × 2 Interlocking Surgical Teeth    Laser Milled 0.4mm      │
│ Surface Finish            Satin Matte (Anti-Glare Theatre)     Passivated ASTM A967    │
│ Joint Mechanism           Solid Forged Spring Action           Spring Resilience Tested│
│ Sterilization Protocol    Steam Autoclave (134°C / 273°F)      Min. 500 Autoclave Cycles│
│ Country of Manufacture    Sialkot, Punjab, Pakistan            ISO 13485 Facility      │
└────────────────────────────────────────────────────────────────────────────────────────┘
```
* **Tab 2 (Regulatory & QA):** Downloadable verified documentation:
  * PDF Link: `EC Certificate MDR 2017/745 (TÜV SÜD Validated)`.
  * PDF Link: `ISO 13485:2016 Quality Management Certificate`.
  * PDF Link: `Mill Test Certificate (MTC) - Chemical Composition Analysis`.
* **Tab 3 (IFU & Care Guide):**
  * Ultrasonic bath parameters (pH 7.0–8.5 neutral enzymatic detergent).
  * Lubrication protocol (Medical-grade silicone oil for hinges).
  * Drying and inspection criteria before autoclaving.

---

### 3.3 Mobile Sticky Action Dock (< 768px)
* Fixed bottom navigation bar (`fixed bottom-0 inset-x-0 bg-white border-t border-[var(--border-subtle)] z-40 p-3 flex items-center justify-between shadow-lg`).
* Displays compact thumbnail (`36px`), SKU & Name (`WR-101-120`), and full-width touch button `[ Add to Quote Basket ]`.

---

## 4. Quote Builder / RFQ Experience (`/quote`)

### 4.1 Process Architecture (3-Step Guided Dossier)
The Quote Builder is not a generic cart—it is a formal **B2B Procurement Request for Quotation** pipeline.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ OFFICIAL REQUEST FOR QUOTATION (RFQ)                               [ Step 1 of 3 ]     │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ ▾ 1. SELECTED INSTRUMENTS & SPECIFICATIONS (2 SKUs · 150 Total Units)                  │
│   ┌──────────────────────────────────────────────────────────────────────────────────┐ │
│   │ [Plate] WR-101-120  Adson Tissue Forceps 120mm        Qty: [ 50 ] units          │ │
│   │         Finish: [ Satin Anti-Glare ▾ ]  Etching: [ Custom Hospital Logo "NHS" ]  │ │
│   │ ──────────────────────────────────────────────────────────────────────────────── │ │
│   │ [Plate] WR-204-145  Metzenbaum Curved Scissors 145mm  Qty: [ 100 ] units         │ │
│   │         Finish: [ Supercut Gold Rings ▾ ] Etching: [ None / Standard ]           │ │
│   └──────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                        │
│ ▾ 2. INSTITUTIONAL & FREIGHT PARAMETERS                                                │
│   Procurement Type:  (•) Hospital / Clinic   ( ) Distributor   ( ) OEM / Private Label │
│   Company Name:      [ St. Thomas NHS Trust Hospital                       ]           │
│   Procurement Officer:[ Dr. Jonathan Davies        ] Email: [ j.davies@gstt.nhs.uk ]   │
│   Phone / WhatsApp:  [ +44 7911 123456            ] Country: [ United Kingdom ▾ ]      │
│   Destination Port:  [ London Heathrow Air Cargo / Port of Felixstowe      ]           │
│   Requested Incoterm:[ FOB Sialkot / Karachi Airport ▾ ]                               │
│   Target Delivery:   [ 2026-11-15                  ] (Minimum 4 weeks for custom forge)│
│                                                                                        │
│ ▾ 3. DRAWINGS, BLUEPRINTS & PACKAGING ARTWORK (Optional)                               │
│   ┌ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┐ │
│     📎 Drag & drop custom laser-etch vector (AI, SVG), PDF drawings, or specs here     │
│     Maximum file size: 10 MB per file. Uploaded securely to isolated encrypted bucket. │
│   └ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ┘ │
│                                                                                        │
│   [x] I verify that these instruments are for lawful medical supply.                   │
│   🛡️ Protected by Cloudflare Turnstile                                                 │
│   [ SUBMIT OFFICIAL RFQ DOSSIER → ]  (Formal Proforma Invoice drafted in ≤ 24 Hours)    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Form Controls & Micro-Interactions
* **Line Item Options:** Each item allows the buyer to configure:
  * Requested Surface Finish (`Satin Matte`, `Mirror Polish`, `Titanium Nitride Gold`).
  * Custom Laser Marking (`Text string or logo upload`).
  * Unit Packaging Preference (`Sterile Pouch`, `Bulk Polybag`, `Custom Rigid Box`).
* **Incoterms 2020 Dropdown:** Strictly formatted options: `FOB (Free on Board - Sialkot/Karachi)`, `CIF (Cost, Insurance & Freight)`, `CFR (Cost and Freight)`, `EXW (Ex Works Sialkot Factory)`, `DDP (Delivered Duty Paid - Select Countries)`.
* **Drag-and-Drop Dropzone:**
  * Active state: Dashed border shifts to Petrol-600 (`#0B6272`) with light Petrol-50 wash.
  * Real-time file validation: Rejects non-conforming formats (accepts `.pdf`, `.dwg`, `.dxf`, `.step`, `.svg`, `.png`, `.jpg`).
  * Progress indicator: Linear bar showing chunk upload status to Supabase `quote-attachments` bucket.

---

## 5. Domestic Pakistan Cash on Delivery (COD) Checkout (`/checkout`)

### 5.1 Eligibility & Guardrails
* **Eligibility Rule:** Cash on Delivery is strictly enabled when:
  1. All items in the basket have a valid domestic public PKR price.
  2. The destination country is selected as **Pakistan**.
  3. Total order value is between `PKR 1,000` and `PKR 50,000` (Domestic courier limit for cash handling).
* If an international export item is in the basket, the UI clearly displays: *"This order contains export-only custom surgical items. Please switch to RFQ Quote Builder."*

### 5.2 3-Step Accordion Interface
1. **Step 1: Contact Information:**
   * Full Name: Required.
   * Pakistani Mobile Number: Formatted with strict input mask: `+92 3XX XXXXXXX`.
   * Email Address: For digital sales invoice and tracking dispatches.
2. **Step 2: Shipping Destination & Courier Zone Automation:**
   * Province Dropdown: `Punjab`, `Sindh`, `Khyber Pakhtunkhwa`, `Balochistan`, `Islamabad Capital Territory`, `Azad Jammu & Kashmir`, `Gilgit-Baltistan`.
   * City Dropdown: Dynamic filter based on Province (e.g. `Lahore`, `Karachi`, `Islamabad`, `Rawalpindi`, `Faisalabad`, `Sialkot`, `Multan`, `Peshawar`, `Quetta`).
   * **Courier Delivery Fee Calculator:**
     * `Zone 1 (Major Urban Centers: Lahore, Karachi, Islamabad)`: **PKR 350**
     * `Zone 2 (Secondary Cities & Regional Hubs)`: **PKR 450**
     * `Zone 3 (Remote Areas & AJ&K)`: **PKR 650**
     * *Free Shipping applied automatically for domestic orders above PKR 10,000.*
   * Street Address: Full surgical clinic, hospital department, or residence address.
   * Delivery Instructions: Optional courier notes (e.g., *"Deliver to OPD Pharmacy Reception"*).
3. **Step 3: Order Review & Cash Collection Terms:**
   * Subtotal, Courier Fee, Sales Tax (18% if applicable), and Total Payable in PKR.
   * Prominent Cash Notice: *"Please keep exact cash ready upon delivery. Courier riders do not carry surgical return authorization."*
   * Action Button: `[ Confirm & Place Cash on Delivery Order (PKR 5,000) → ]`.

---

## 6. Confirmation & Status Tracking Screens

### 6.1 RFQ Confirmation Screen (`/quote/confirmation/[id]`)
* **Visual Anchor:** Steel checkmark badge in Tungsten Gold (`#D2A93A`).
* **Header:** *"Official Request for Quotation Received"*.
* **Reference Identifier:** Formatted in JetBrains Mono with 1-click copy: `RFQ-2026-0849`.
* **Procurement SLA Guarantee:**
  * Estimated Proforma Turnaround: **≤ 24 Business Hours**.
  * Assigned Export Desk: *Europe & UK Surgical Division*.
* **Status Timeline Component:**
  * Step 1: `Submitted` (Green Active).
  * Step 2: `Technical Review & Metallurgy Check` (Pending).
  * Step 3: `Proforma Invoice & Pricing Issued` (Upcoming).
  * Step 4: `Production & Export Dispatch` (Upcoming).
* **Direct Communication Bridge:**
  * Button 1: `[ Download RFQ Summary PDF ]`.
  * Button 2: `[ Chat with Sialkot Export Director on WhatsApp (+92 300 1234567) ]` (Pre-fills message with `RFQ-2026-0849`).

### 6.2 COD Order Confirmation Screen (`/checkout/confirmation/[id]`)
* **Header:** *"Order Confirmed — Dispatches via Leopard / TCS Express"*.
* **Order Identifier:** `ORD-2026-1142`.
* **Summary Card:** Item list, total cash payable upon receipt (`PKR 5,000`), and recipient address.
* **SMS Notice:** *"An automated confirmation SMS has been dispatched to +92 300 1234567. Our dispatch team will verify address via phone before courier pickup."*

---

## 7. Empty, Error, and Edge Case UI Specifications

### 7.1 Catalog Zero-Results State (`/products?search=unknown`)
* **Visual Illustration:** Minimalist line-art illustration of an empty surgical tray with hairline borders.
* **Headline:** `.type-h3`: *"No instruments match your criteria."*
* **Supporting Body:** *"We could not find any instruments matching 'unknown' with the selected filters."*
* **Remediation Actions:**
  1. Primary Button: `[ Reset All Filters ]` (Restores full catalog).
  2. Secondary Action: Suggest nearest clinical categories (e.g. *"Did you mean Forceps or Scissors?"*).
  3. Custom Forging Callout: *"Looking for a custom pattern or discontinued instrument? [ Contact our Custom Forging R&D Team → ]"*.

### 7.2 Quote Basket Empty State (`/quote`)
* **Visual State:** Polished empty specimen plate with subtle grid overlay.
* **Headline:** *"Your RFQ basket is currently empty."*
* **Body:** *"Browse our 28 clinical instrument categories to assemble your tender bill of quantities or custom manufacturing inquiry."*
* **Action:** Direct navigation pill buttons to top categories: `[ Browse Forceps ]`, `[ Browse Scissors ]`, `[ Browse Needle Holders ]`.

### 7.3 Network & Server Error Boundary (500 / Connection Loss)
* **Visual State:** Dark slate emergency card with warning amber beacon.
* **Headline:** *"Temporary Connection Interruption"*.
* **Body:** *"Our catalog service experienced a transient interruption. Your basket items have been safely preserved in local session storage."*
* **Action:** `[ Retry Request ]` button, accompanied by direct emergency email: `export@wranglersurgical.com`.

### 7.4 Form Validation & File Upload Error States
* **File Too Large (> 10MB):** Inline red error badge under dropzone: `File exceeds 10MB limit. Please compress CAD/PDF drawings or share via cloud link.`
* **Invalid Phone Mask:** `Please enter a valid Pakistani mobile number starting with 03XX or +92 3XX.`
* **Turnstile Failure:** Toast alert with auto-refresh mechanism: `Security verification expired. Please click to verify you are human.`

---

## 8. Design Tokens & CSS Bindings Summary

| UI Component | CSS Token Binding | Hex Value / Spec |
|---|---|---|
| **Catalog Canvas** | `bg-[var(--canvas)]` | `#F5F7F7` (Steel-50) |
| **Specimen Plate Card** | `bg-white`, border `1px solid var(--border-subtle)` | `#FFFFFF`, border `#E9EDEE` |
| **Plate Rulers & Ticks** | `text-[var(--text-muted)]`, `border-[var(--color-steel-400)]` | `#5A696E`, `#8F9FA3` |
| **Catalog Primary CTA** | `bg-[var(--color-petrol-600)]`, text white | `#0B6272` |
| **Catalog Secondary CTA**| `bg-[var(--surface-inverse)]`, text white | `#0A1214` (Ink-950) |
| **Domestic Price Accent** | `text-[var(--color-tungsten-500)]` | `#B88A24` |
| **Table Striping** | Even: `bg-white`, Odd: `bg-[var(--color-steel-50)]` | `#FFFFFF` / `#F5F7F7` |
| **Sticky Bar Shadow** | `shadow-[var(--shadow-elevated)]` | `0 10px 30px -4px rgba(10,18,20,0.12)` |
| **Typography - SKU** | `font-[var(--font-mono)]` | `JetBrains Mono` |
| **Typography - Titles**| `font-[var(--font-heading)]` | `Inter Tight` |
