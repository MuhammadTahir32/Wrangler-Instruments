# Functional Test Plans Specification (P9-01)
### Wrangler Surgical Instruments — Webstore & Admin · v1.0
### Gate: Milestone M6 (Release Candidate)

---

## 1. Overview & Objective

This document defines the formal functional test specification for Wrangler Surgical Instruments. It establishes deterministic test matrices, preconditions, test procedures, expected outcomes, and edge-case boundaries across four critical business domains:
1. **International Quote (RFQ) Submission Lifecycle**
2. **Domestic Cash-on-Delivery (COD) Checkout Lifecycle**
3. **Admin Operations Lifecycle & Role-Based Access Control (RBAC)**
4. **Boundary, Failure Mode & Defensive Edge-Case Safeguards**

Every test case defined herein is automated and verified in `tests/unit/functional-test-plans.test.ts`.

---

## 2. Test Execution Matrix Summary

| Suite ID | Domain | Test Cases | Priority | Automation Target |
|---|---|:---:|:---:|---|
| **TC-RFQ** | International Quote & RFQ Engine | 8 Cases | Critical | `tests/unit/functional-test-plans.test.ts` |
| **TC-COD** | Domestic Cash-on-Delivery Engine | 8 Cases | Critical | `tests/unit/functional-test-plans.test.ts` |
| **TC-ADM** | Admin Operations & RBAC Engine | 10 Cases | Critical | `tests/unit/functional-test-plans.test.ts` |
| **TC-EDG** | Boundary & Defensive Safeguards | 10 Cases | High | `tests/unit/functional-test-plans.test.ts` |
| **Total** | | **36 Cases** | | **100% Automated** |

---

## 3. Domain 1: International Quote Submission Lifecycle (TC-RFQ)

### Business Context
Wrangler Surgical manufactures precision instruments for audited distributors, NHS suppliers, and hospital trusts across the UK, Europe, and North America. The quotation engine enables both guest and registered B2B buyers to request customized volume quotes with custom part markings, Incoterms, and currency options.

| Test ID | Test Scenario | Preconditions | Input Data / Actions | Expected Outcome |
|---|---|---|---|---|
| **TC-RFQ-01** | Guest Quote Submission | Empty session, no authenticated customer account | Single-use Metzenbaum scissors (100 units), country: "United Kingdom", email: `purchasing@nhs-trust.co.uk` | Quote successfully created with status `received`, assigned tracking code `WS-RFQ-2026-XXXX`, and 24h SLA response countdown initialized. |
| **TC-RFQ-02** | Multi-Currency Wholesale Pricing | Item has base USD price `$18.50` | Select currency: `GBP`, `EUR`, `USD` | Correct currency conversion rate applied according to settings store; line totals and estimated CIF/FOB totals reflect selected currency. |
| **TC-RFQ-03** | Minimum Order Quantity (MOQ) Validation | SKU `WS-SUSI-PACK` has MOQ of 50 units | User attempts to submit RFQ with quantity = 25 units | Submission blocked; system displays inline error specifying minimum order volume of 50 units. |
| **TC-RFQ-04** | Pack-Tier Volume Discount Thresholds | Tier 1: 50–99 (0%), Tier 2: 100–499 (10%), Tier 3: 500+ (18%) | Cart with 250 units of surgical forceps | Volume tier correctly evaluated at Tier 2 (10% discount applied to wholesale estimate). |
| **TC-RFQ-05** | Technical Document Attachment | Max attachment size 15 MB, allowed types: PDF, DWG, STEP, PNG | Upload `oem_custom_scissors_drawing.pdf` (4.2 MB) | File successfully attached to RFQ payload with sanitized file name and preview thumbnail. |
| **TC-RFQ-06** | Invalid File Attachment Rejection | Disallowed executable or oversized file | Upload `macro_script.exe` or `huge_drawing.zip` (25 MB) | Attachment rejected with descriptive error message; form prevents submission until file is removed. |
| **TC-RFQ-07** | Incoterms 2020 Option Handling | Quote builder supports Incoterms | Select `FOB Sialkot Dry Port`, `CIF London Heathrow`, or `DDP Frankfurt` | Incoterm metadata permanently stamped onto the RFQ dossier for factory freight planning. |
| **TC-RFQ-08** | RFQ Status Tracking Lookup | Existing quote `WS-RFQ-2026-7821` | Enter tracking ID and matching contact email on `/quote/status` | Complete dossier rendered: current pipeline stage, assigned sales rep, and live communication thread. |

---

## 4. Domain 2: Domestic COD Checkout Lifecycle (TC-COD)

### Business Context
Domestic Pakistani hospitals, clinics, and surgical retailers can order high-turnover instruments with Cash on Delivery across four courier zones.

| Test ID | Test Scenario | Preconditions | Input Data / Actions | Expected Outcome |
|---|---|---|---|---|
| **TC-COD-01** | Domestic Geographical Gate | Cart has COD-eligible items | Customer selects country: `Pakistan` | COD checkout lane remains active; domestic address fields (City, Courier Zone) are revealed. |
| **TC-COD-02** | International COD Ineligibility | Cart has COD-eligible items | Customer selects country: `United States` or `Germany` | COD lane is automatically locked; user is redirected to the International RFQ / Bank Wire lane with explanation. |
| **TC-COD-03** | Pakistani Phone Normalization (`+92`) | Mobile phone input field | Enter `0300 1234567` or `0321-9876543` | Sanitized to canonical format `+923001234567` adhering to courier API requirements. |
| **TC-COD-04** | Invalid Phone Rejection | Mobile phone input field | Enter invalid length `030012` or non-Pakistani prefix | Submission blocked with validation error: "Please enter a valid 11-digit Pakistani mobile number". |
| **TC-COD-05** | Delivery Zone 1: Sialkot Local Hub | Address city: `Sialkot` or `Daska` | Cart weight: 1.5 kg | Assigned to Zone 1; delivery fee calculated at flat PKR 350; estimated transit 24 hours. |
| **TC-COD-06** | Delivery Zone 2: Punjab Major Metros | Address city: `Lahore`, `Rawalpindi`, `Faisalabad` | Cart weight: 2.0 kg | Assigned to Zone 2; delivery fee calculated at PKR 500; estimated transit 24–48 hours. |
| **TC-COD-07** | Delivery Zone 3: Sindh / KPK Hubs | Address city: `Karachi` or `Peshawar` | Cart weight: 2.0 kg | Assigned to Zone 3; delivery fee calculated at PKR 750; estimated transit 48–72 hours. |
| **TC-COD-08** | Delivery Zone 4: Remote Areas & AJK | Address city: `Quetta`, `Gilgit`, `Muzaffarabad` | Cart weight: 3.5 kg | Assigned to Zone 4; delivery fee calculated at PKR 1,100; transit time advisory displayed. |

---

## 5. Domain 3: Admin Operations Lifecycle & RBAC (TC-ADM)

### Business Context
Administrative users operate within an Ink-950 sidebar environment with strict Role-Based Access Control protecting catalog, commercial pricing, orders, and regulatory certificates.

| Test ID | Test Scenario | Preconditions | Input Data / Actions | Expected Outcome |
|---|---|---|---|---|
| **TC-ADM-01** | Owner Role Full Authority | Authenticated as `owner` | Access `/admin/settings`, team management, financial exports, delete products | Full access granted across all 20 permission domains. |
| **TC-ADM-02** | QA Inspector Read-Only Restriction | Authenticated as `qa_inspector` | Attempt to modify product wholesale price or delete an order | Access denied; action buttons suppressed; direct mutation API returns 403 Forbidden. |
| **TC-ADM-03** | Sales Rep Quote Management | Authenticated as `sales_rep` | View quotes, submit proforma prices, send WhatsApp bridge message | Permitted to manage assigned quotes; prohibited from modifying global company settings. |
| **TC-ADM-04** | Last Owner Protection Safeguard | Team roster has 1 active `owner` | Admin attempts to revoke owner role or delete the sole owner | System rejects action with warning: "Cannot remove or demote the last remaining account Owner". |
| **TC-ADM-05** | Product Catalog State Machine | Product in `draft` state | State progression: `draft` → `review` → `published` → `archived` | Product only becomes visible in public catalog when reaching `published` state; archived products cannot be ordered. |
| **TC-ADM-06** | Proforma Quotation PDF Generation | RFQ in `priced` state | Admin clicks "Generate Proforma PDF" | Creates compliant PDF with Sialkot Chamber of Commerce credentials, bank wire coordinates, and snapshotted prices. |
| **TC-ADM-07** | Quote-to-Order Conversion | Quote accepted by customer | Admin triggers "Convert Quote to Order" | New order created with line items, snapshotted unit prices, customer record linked, and quote marked `converted`. |
| **TC-ADM-08** | Regulatory Certificate Surveillance | Certificate expiry date set to current date + 45 days | System background evaluation | Status automatically transitions to `expiring_soon`; warning beacon displayed in Admin and Navbar. |
| **TC-ADM-09** | Expired Certificate Quarantine | Certificate expiry date is in the past | System background evaluation | Status transitions to `expired`; certificate is quarantined and excluded from public compliance badge wall. |
| **TC-ADM-10** | Warehouse Consignment Manifest Generation | Order in `confirmed` state | Warehouse staff generates packing slip | PDF generated with item checklist, batch lot numbers, courier barcode simulation, and COD collection amount. |

---

## 6. Domain 4: Boundary & Defensive Safeguards (TC-EDG)

### Business Context
A resilient enterprise system must gracefully withstand malformed inputs, storage corruption, and race conditions without unexpected crashes or silent data loss.

| Test ID | Test Scenario | Preconditions | Input Data / Actions | Expected Outcome |
|---|---|---|---|---|
| **TC-EDG-01** | Out of Stock Ordering Block | SKU inventory level = 0 | User attempts to add SKU to COD cart | Button displays "Out of Stock"; click is disabled; server function returns out-of-stock error code. |
| **TC-EDG-02** | Negative Quantity Injection Guard | Product quantity input | Malicious user submits negative quantity (`quantity = -5`) | Input clamped to minimum 1 (or MOQ); API rejects request with validation error. |
| **TC-EDG-03** | LocalStorage Corruption Self-Healing | `localStorage` contains invalid/malformed JSON string | User opens basket or admin settings | Engine catches `SyntaxError`, logs operational warning, resets store to clean defaults without page crash. |
| **TC-EDG-04** | Email Format Strict Validation | Email input field | Submit `user@` or `invalid.email.com` without `@` | Form marks field invalid; browser HTML5 + Zod validator blocks request. |
| **TC-EDG-05** | SQL Injection Pattern Rejection | Search input on catalog or admin | Enter `' OR '1'='1` or `; DROP TABLE products;` | Sanitized safely through parameterized query builder; returns 0 matches without SQL syntax error. |
| **TC-EDG-06** | Cross-Site Scripting (XSS) Sanitization | Customer notes or RFQ comments | Enter `<script>alert('XSS')</script>` | Content escaped and rendered strictly as plaintext string; zero script execution. |
| **TC-EDG-07** | Duplicate RFQ Idempotency Guard | Rapid double-click on "Submit RFQ" button | User submits form twice within 500 ms | Second request detected via client lock & idempotency token; only one RFQ created in database. |
| **TC-EDG-08** | Unknown City Delivery Fee Fallback | Domestic checkout with unlisted rural town | Customer enters unlisted town name | Engine defaults safely to Zone 4 (PKR 1,100) and displays courier confirmation advisory. |
| **TC-EDG-09** | Zero-Value Order Total Guard | Checkout payment calculation | Order item total calculated as PKR 0 | System halts checkout: "Order total must be greater than zero". |
| **TC-EDG-10** | Session Expiry Graceful Redirect | Admin auth token expired | User attempts privileged action | Action intercepted; draft changes preserved in temporary memory; user redirected to `/admin/login`. |

---

## 7. Acceptance Criteria (Gate M6)

1. **100% Automated Coverage**: All 36 test scenarios must have dedicated unit/functional assertions in Vitest.
2. **Zero Failures**: Test suite must run clean with `0 failed` tests.
3. **Type Strictness**: 0 TypeScript errors under `tsc --noEmit`.
4. **Execution Performance**: Full functional test plan suite must execute within < 5 seconds in CI environments.
