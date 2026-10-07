# Asset Inventory & Specification Matrix
### Wrangler Surgical Instruments · v1.0
**Status:** In Progress (`P0-02`)

This document catalogues every digital asset required for the webstore and admin panel, establishing dimensions, formats, optimization standards, and acquisition status.

---

## 1. Brand Identity Assets (`public/brand/`)

| Asset | Format | Target Dimensions | Description & Colorway | Usage | Status |
|---|---|---|---|---|---|
| `wrangler-logo.png` | PNG (Raster) | 250 × 80 px | Official website logo: Teal `#04788D` ECG pulse 'W' circle + italic "rangler Instruments" | Light surfaces (Navbar, Invoice, Header) | **Active Official Asset** |
| `wrangler-logo-white.png` | PNG (Raster) | 250 × 80 px | Official logo inverted with white typography + original teal pulse mark | Dark surfaces (Hero, Dark sections, Admin sidebar) | **Active Official Asset** |
| `wrangler-symbol.png` | PNG (Raster) | 64 × 64 px | Isolated circular ECG pulse 'W' brand symbol | Favicon, app icon, compact mobile mark | **Active Official Asset** |

---

## 2. Regulatory & Certificate Records (`public/certificates/`)

In compliance with PRD §2.1 (Screenshot 6 audit), all certifications must be presented as **verifiable records** with issuing bodies, certificate numbers, scope, and downloadable validation documents.

| ID | Certification | Issuing Body / Standard | Scope | Document Target | Status |
|---|---|---|---|---|---|
| `CERT-01` | **ISO 13485:2016** | BSI / SGS / TUV | Medical Devices — Quality Management Systems | `iso-13485.pdf` | Metadata indexed / Staged |
| `CERT-02` | **CE Mark (EU MDR)** | Notified Body (2797 / 0123) | Class I & Class IIa Reusable & Single-Use Instruments | `ce-mark-mdr.pdf` | Metadata indexed / Staged |
| `CERT-03` | **UKCA** | UK Approved Body | UK Medical Device Regulations 2002 | `ukca-certificate.pdf` | Metadata indexed / Staged |
| `CERT-04` | **FDA Device Listing** | US Food & Drug Administration | Establishment Registration & Device Listing | `fda-establishment.pdf` | Metadata indexed / Staged |
| `CERT-05` | **ISO 14001:2015** | Accredited Registrar | Environmental Management System | `iso-14001.pdf` | Metadata indexed / Staged |
| `CERT-06` | **EC REP Mandate** | European Authorized Representative | EU Regulatory Representation (MDR 2017/745) | `ec-rep-agreement.pdf` | Metadata indexed / Staged |

---

## 3. Product Photography Standard ("Plates") (`public/products/`)

Per the **"Calibrated"** Brand Theme (§8.4) and PRD §18.1 (Risk R4):
- **Aspect Ratio**: 4:5 vertical plate (`800 × 1000 px` master, responsive `srcset`).
- **Color Space**: sRGB, WebP/AVIF output.
- **Lighting & Composition**: Precision instrument isolated on neutral steel canvas (`#F5F7F7`), centered along technical ruler axis, subtle contact drop shadow (no harsh reflections).
- **Target Count**: ~758 catalog items.
- **Hero / Priority SKUs**: 30 hero instruments for Home, Category covers, and craft storytelling (Triple-Forged, Single-Use SUSI, Electrosurgical).

---

## 4. Factory & Facility Imagery (`public/factory/`)

Used for trust verification across the About, Quality, and Sustainability hubs:
1. `sialkot-forge.webp` (Hot drop-forging and high-grade stainless tooling)
2. `cnc-milling.webp` (Precision CNC wire-EDM and milling)
3. `hand-finishing.webp` (Artisan instrument alignment and serration filing)
4. `cleanroom-packaging.webp` (ISO Class 7 cleanroom pouch sealing and sterilization)
5. `qa-optical-comparator.webp` (Micrometer optical tolerance verification)

---

## 5. Technical Documents & Catalogs (`public/documents/`)

- General Surgical Catalog (Master PDF, ~120 pages)
- Dental & Oral Surgery Supplement (PDF)
- Single-Use (SUSI) Hospital Range Specification Sheet
- IFU (Instructions for Use & Sterilization Guidelines - ISO 17664 compliant)
