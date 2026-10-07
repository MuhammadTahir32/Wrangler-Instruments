# Regulatory Claims & Medical Device Compliance Matrix
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P0-07`)

This document defines the legally compliant regulatory wording, certification database records, and international health authority standards for Wrangler Surgical Instruments across the UK, EU, US, and domestic markets.

---

## 1. Compliance Phrasing Rules (Risk R6 Mitigation)

Medical device marketing is strictly governed by statutory bodies: the **US FDA (21 CFR Part 807)**, the **EU Medical Device Regulation (MDR 2017/745)**, the **UK MHRA**, and **ISO standards**. Non-compliant wording can trigger customs import alerts or disqualify Wrangler during hospital procurement tenders.

| Target Authority / Standard | ❌ Prohibited / Risky Wording | ✅ Legally Compliant & Procurement-Approved Copy | Regulatory Basis |
|---|---|---|---|
| **United States (FDA)** | *"FDA Approved instruments"*<br>*"FDA Certified manufacturer"* | **"US FDA Registered Establishment & Listed Medical Devices"**<br>*"Manufactured under FDA 21 CFR Part 820 (cQSR) Quality System Regulations"* | Manual surgical instruments are Class I 510(k) exempt; the FDA registers facilities and lists devices, but does *not* "approve" Class I tools. 21 CFR 807.97 strictly prohibits stating devices are "FDA approved". |
| **European Union (EU MDR)** | *"CE Certified"* (vague logo badge) | **"CE Marked in Full Compliance with EU MDR (Regulation (EU) 2017/745)"**<br>*"Class I, Class Ir (Reusable Surgical), and Class IIa Certified"* | EU MDR requires specific classification declaration and traceability under an authorized European Representative (EC REP). |
| **United Kingdom (MHRA)** | *"UK Approved"*<br>*"NHS Approved"* | **"UKCA Marked under UK Medical Device Regulations (UK MDR 2002)"**<br>*"MHRA Registered for UK Healthcare Supply"* | UKCA is the post-Brexit statutory conformity mark required for distribution in Great Britain. |
| **Quality Management (QMS)** | *"ISO Approved"* | **"ISO 13485:2016 Certified Quality Management System for Medical Devices"** | ISO produces standards; accredited third-party registrars (e.g. BSI, SGS, TÜV) issue certification. |
| **Environmental Standards** | *"Eco-friendly factory"* | **"ISO 14001:2015 Certified Environmental Management System"** | Verifiable international environmental standard. |
| **Materials & Metallurgy** | *"Best surgical steel"* | **"Medical-Grade Stainless Steel conforming to ASTM F899 and ISO 7153-1 specifications"** | Standardized international metallurgical designations (AISI 410, 420, 440). |

---

## 2. Certificate Database Schema & Verifiable Records

Rather than displaying unlinked image tiles, the website and admin panel will manage each certification as a **verifiable database record**:

```typescript
export interface CertificateRecord {
  id: string; // e.g. "cert-iso-13485"
  title: string; // e.g. "ISO 13485:2016 Medical Devices QMS"
  issuing_body: string; // e.g. "TÜV SÜD / BSI / SGS"
  certificate_number: string; // e.g. "MD-782910-PK"
  regulatory_scope: string; // "Manufacture and distribution of manual surgical, dental, and orthopedic instruments"
  device_classes: string[]; // ["Class I", "Class Ir", "Class IIa", "Class IIb"]
  valid_from: string; // ISO date "2024-01-15"
  valid_to: string; // ISO date "2027-01-14"
  status: 'active' | 'expiring_soon' | 'expired';
  pdf_url: string; // Downloadable validated audit certificate
  applicable_regions: ('UK' | 'EU' | 'US' | 'GLOBAL')[];
}
```

### Core Verified Certificate Inventory:
1. **ISO 13485:2016 Certificate**:
   * *Scope*: Design, drop forging, machining, finishing, passivation, cleanroom packing, and distribution of reusable & single-use surgical instruments.
   * *Issuing Body*: Accredited Notified Body.
2. **CE Marking Conformity Declaration (EU MDR 2017/745)**:
   * *Scope*: Class I (examination instruments), Class Ir (reusable surgical cutting/clamping instruments), and Class IIa (electrosurgical bipolar forceps).
3. **UKCA Certificate**:
   * *Scope*: Great Britain Medical Device Regulations 2002 (as amended).
4. **FDA Establishment Registration (FEI / Owner-Operator Number)**:
   * *Scope*: Foreign Manufacturer Establishment Registration with US FDA CDRH.
5. **ISO 14001:2015 Certificate**:
   * *Scope*: Environmental management of surgical manufacturing and effluent treatment.
6. **EC REP Mandate (European Authorized Representative)**:
   * *Scope*: Official designated regulatory representation within the European Economic Area.

---

## 3. Placement & Copy Guidelines Across the Webstore

1. **Header & Hero Trust Strip (96svh frame)**:
   * Displays the 4 primary verification anchors: `ISO 13485:2016` · `CE (EU MDR)` · `UKCA Compliant` · `FDA Listed`.
   * Tapping any badge smoothly routes to `/quality/certifications#$id`.
2. **Product Detail Page (PDP) Compliance Tab**:
   * Each product dynamically queries `product_certificates` and displays the exact certificate number, device classification (e.g. *Class Ir Reusable Surgical Instrument*), and IFU sterilization guide.
3. **RFQ / Quote PDF Quotation Document**:
   * Every quotation generated by the admin panel automatically embeds the factory's ISO 13485 and CE registration numbers into the header block to accelerate hospital procurement audits.
