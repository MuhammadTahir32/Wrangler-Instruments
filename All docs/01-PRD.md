# Wrangler Surgical Instruments — Webstore & Admin Rebuild
## Extended Product Requirements Document (PRD) v1.0

| | |
|---|---|
| **Status** | Draft for approval — no implementation before sign-off |
| **Source material** | 21 website screenshots (zip 1), 2 admin-panel samples (zip 2), `download.md` (Awwwards token/guideline spec), your brief |
| **Companion docs** | `02-BRAND-THEME.md`, `03-IMPLEMENTATION-PLAN.md`, `04-ROADMAP.md`, `05-PROGRESS-TRACKER.md` |

**Scope tags used throughout**
- `MVP` — launch gate. The smallest system that can go live and take real quotes and COD orders.
- `NOW` — required for v1.0 per your brief, built in the same program but may land after the MVP gate.
- `FUT` — deliberately deferred; architecture must not block it.

**Evidence labels:** **Observed** (seen in the screenshots) · **Research** (retrieved from the web, limited depth) · **Pattern** · **Recommendation** · **Hypothesis** · **Assumption** · **Risk**.

---

## 1. Project interpretation

**Client / niche:** Wrangler Surgical Instruments — a surgical, dental and orthopaedic instrument **manufacturer** with a factory in Sialkot and a corporate office in Lahore, Pakistan. **Observed:** copy repeatedly refers to "Wrangler Instruments UK" and cites UK/NHS/MDR/UKCA, so UK/EU export is a core market.

**Project type:** hybrid — **B2B e-commerce + lead generation + manufacturer brand site + operational admin**. A catalog-led, quote-first webstore with a COD order lane.

**Primary business objective:** convert qualified buyers (hospitals, distributors, clinics, private-label brands) into **quote requests and repeat orders**, and prove credibility (certifications, quality systems) fast enough that they trust a Pakistani manufacturer with a medical-device purchase.

**Secondary objectives:** let domestic buyers order small quantities by COD; give staff one place to run catalog, quotes, orders, inventory and content; build organic search presence for instrument-name and manufacturer queries.

**Assumptions** (change any of these and sections 6, 10 and 12 change with them)
1. **A1** Prices are **not** public today (no price visible anywhere in the screenshots). Default: products are `quote_only`; staff may mark individual products `public` price.
2. **A2** COD is for **Pakistan-domestic** buyers only. International buyers use the quote lane (COD cannot work cross-border).
3. **A3** English-only at launch.
4. **A4** The ~758 existing products are exportable from the current WordPress/WooCommerce store (CSV or DB), or can be scraped.
5. **A5** One brand, one legal entity on the new site. The "UK" naming inside copy needs client confirmation (§18).

---

## 2. Source-site audit (all 21 screenshots)

The existing site is a **WordPress/WooCommerce-style catalog**. It is credible in content but weak in presentation, B2B conversion and product data.

### 2.1 Page-by-page findings

| # | Screenshot | What it contains (Observed) | Keep (concept) | Modernize / Redesign |
|---|---|---|---|---|
| 1 | Landing page | Teal top bar ("Available 24/7" dropdown), centered nav, photo hero with white headline over a bright image, "About" block, global-surgical-care statistics (5 B / 16 M / 143 M), "Our Strategies" (Private Labeling · Distribution · Global Surgical Care), Qualified Staff / Instruments counters, certification roundels (ISO 13485, ISO 14001, CE, FDA, ISO), "Our Global Presence" teal band, two location cards, footer | Mission story, certifications up front, private-label/distribution positioning, two locations | **Hero text is illegible** over the bright image; counters render "0+" (animation never fired); "Global Presence" is an **empty teal block** (map missing); statistics are uncited; sections look identical (card on photo) → full redesign |
| 2 | About us | Hex-pattern banner, mission + image collage, **vertical timeline 2007–2021** (founded, EU export 2008, CE 2008, FDA 2009, Medica 2011, ISO 13485 2012, Lahore office 2018, Class IIA 2020, Class IIB 2021), "About Wrangler-Surg" long copy, "Core Values" band | The timeline is the strongest trust asset; core values | Zig-zag timeline is hard to scan; long grey text walls; redesign as scroll-driven milestone ruler. **Regulatory wording needs review** ("FDA Approved" — see §18 R6) |
| 3 | Solutions | Collage hero, "Medical Solutions for Every Need", bulleted categories (Bipolar, Triple Forged, Triple Forged SUSI, Cantabra TiAlN-coated), "Why Choose…", "Buy from your trusted manufacturer" | Product-line taxonomy: **single-use (SUSI)**, triple-forged, bipolar, coated | Floating, misaligned images; SEO-style paragraph copy; becomes a comparison-led Solutions page |
| 4 | MDR | "Our Product Overview" hex hero, five "Why single-use" benefit blocks, building photo, "Request A Quote" | Single-use value argument; **"Request A Quote" is the right CTA** | Overlaps heavily with Solutions → **merge** into one Single-Use & MDR page |
| 5 | Quality Assurance | Hex hero, QA block with cut-out photo, dark photo section, "Please contact us" CTA card | QA as a named pillar | Mostly empty content; needs real process steps, inspection data, documents |
| 6 | Certificates | 10 certificate tiles: UKCA, UK crest, US HHS, CMC ×2, Swiss-style cross, CE ×2, EC REP, ISO | Certificate wall | Tiles carry **no names, numbers, scope or validity**; make each a verifiable record |
| 7 | R&D | Large headline over a surgical-marking photo, three icon cards (single-use, procedure packs, reusable), CTA card | Three-line offer (single-use / procedure packs / reusable) | Thin content; headline duplicates a Sustainability subpage |
| 8 | Contact | Banner, address + hours cards, form (first, last, phone, email, subject, message) | Two emails (info@, sales@), hours, form | Form lacks inquiry type, product context, country, file upload, bot protection |
| 9 | Sustainability (hub) | "Our Sustainability Missions": material selection, waste reduction, circular economy, packaging, empowering providers | Sustainability as brand value | Alternating image/text template repeated everywhere |
| 10–15 | Sustainability subpages 1–6 | (1) Ethical manufacturing, (2) Child labour — CSR, (3) How electrosurgery works, (4) Breast-cancer awareness, (5) Types of surgical instruments, (6) Care & sterilization of equipment | CSR commitments | **Content-type mismatch:** subpages 3, 5 and 6 are **educational guides**, not sustainability. They are the site's best SEO assets and are buried → move into a **Resources** hub |
| 16 | Categories mega-menu (photo) | **28 categories** in a 4-column menu (Biopsy Instruments, Curettes, Extractors, Instrument Accessories, Needle Holders, Retractors, Sounds · Calipers, Cutters & Pliers, Forceps, Knives & Scalpel, Knives & Blades, Probes, Rongeurs · Chisel & Osteotome, Dilators, Hammers & Mallets, Lid Plate, Punches & Snare, Scalpel, Suction Tubes · Clamps, Elevators, Hooks, Mirrors, Raspatory, Scissors & Shears, Tongue Depressor) | Category-first navigation | Alphabetical, no grouping; **overlap** (Knives & Scalpel / Knives & Blades / Scalpel); needs specialty grouping |
| 17–18 | Category pages (Biopsy: 3 results; Chisel & Osteotome: 15 results) | Large title, descriptive paragraph (styled in default blue/brown — a styling bug), result count, sort, 3-column cards, numbered pagination | Category intro copy (SEO value) | Plain cards; no filters on category pages; weak scanability |
| 19 | Product listing | **758 products, 51 pages of 15.** Search box; **11 facets**: Categories, Family, Application, Size, Style, Tip Style, Tip Type, Brand, Grade (Disposable Single Use / Superior / Surgical / Val OR), Sterility (Non-sterile / Sterile / Sterilized), Material (Japanese stainless / Stainless) | **The facet model is excellent and procurement-appropriate** — keep all of it | Narrow sidebar of dropdowns, no counts, no active chips, no list/table view, 15/page is too few |
| 20–21 | Product detail (two samples) | Title, gallery with 3 thumbs, **wishlist**, category chip, tag chips (Ear / Orthopedic / Triple Forged™), **"Book Appointment" + "Contact Us"**, "Related products" | Related products, tags | **No SKU, dimensions, material, grade, sterility, documents, MOQ or price.** Wishlist and "Book Appointment" are consumer-retail patterns that don't fit a manufacturer → replace with **Add to Quote** |

### 2.2 Cross-cutting problems (Observed)
1. Every inner page opens with the same hex-pattern banner — no page has its own identity.
2. Body copy is small, light grey on white (low contrast), in long unbroken blocks.
3. Page widths shift (narrow product column vs. full-width banners) — no consistent grid.
4. Three overlapping CTAs ("Request an Appointment", "Book Appointment", "Contact Us") with no clear primary.
5. Product photos are low-resolution cut-outs on white with inconsistent crops and angles.
6. Footer is a pale-blue card — fine structurally, but "Blog" is linked and no blog is shown.
7. Copy inconsistencies: "Wrangler Instruments UK" vs Pakistan addresses; "Wrangler-Surg".

### 2.3 Retain / modernize / redesign summary

| Decision | Items |
|---|---|
| **Retain (concept)** | Category-led catalog · the 11-facet model · certification-first trust · timeline story · single-use + triple-forged positioning · private label / distribution offer · "Request a Quote" CTA · two-location structure · the teal heritage color |
| **Modernize** | Navigation (grouped mega-menu) · listing + filter UX · footer · contact form · certificate presentation · category intros · related products |
| **Redesign completely** | Hero · home section system · product detail page · timeline · global-presence map · all inner-page banners · statistics presentation · Sustainability/Resources IA |
| **Remove** | Wishlist · "Book Appointment" (unless the client confirms appointments are real) · hex-pattern banner repetition · "Available 24/7" top-bar dropdown (replace with real hours + WhatsApp if applicable) |

---

## 3. Market research & industry conventions

> **Research depth: light.** Two searches of directory listings and third-party catalog pages. I did **not** open competitor websites. Treat as directional; a proper audit of 5–8 named sites is task `P0-04` in the tracker.

**Research finding — Sialkot manufacturers sell on enquiry.** Listings for Sialkot makers (Doyen Hercules, Tata Surgical, Central Surgical, Shameel, MedSnip) consistently use "send your enquiry / request catalogue and price list", minimum order quantities (e.g., 44 pieces in one trade-portal listing), "samples available", flexible Incoterms (FOB/CIF/C&F), and WhatsApp/phone as contact channels.
**Research finding — Western distributors sell on specification.** A McKesson-listed Sklar product shows a structured spec table (grade, material, sterility, tip type, type number, UNSPSC code, country of origin) plus "Frequently viewed together"; Sklar describes five stainless-steel grades and 23,000+ SKUs; Aesculap leans on downloadable catalogs and distributor ordering.
**Pattern:** B2B surgical-instrument buyers expect (1) **specification-grade product data**, (2) **certification proof**, (3) a **quote / enquiry path** rather than a retail cart, (4) catalog/datasheet downloads.
**Opportunity:** most manufacturer sites in this niche appear to be template-grade. A fast, spec-rich, visually distinctive catalog with a **real quote workflow** is a credible differentiator. *(Hypothesis — validate with the competitor audit.)*

### 3.1 Feature classification (Expected · Valuable · Conditional · Optional · Unnecessary)

| Feature | Class | Reason |
|---|---|---|
| Category + faceted catalog, SKU-level spec data | Expected | Core procurement behavior |
| Request quote / quote basket | Expected | The Sialkot norm and the B2B norm |
| Certification wall with verifiable records | Expected | Medical-device trust gate |
| Datasheet / IFU / catalog PDF download | Valuable | Distributor workflow |
| Private-label / OEM page | Valuable | Stated strategy on the current site |
| COD checkout | Conditional | Only valid domestic (A2); user-mandated |
| Table view with bulk qty + add-to-quote | Valuable | Differentiator; matches how buyers list SKUs |
| Customer accounts (quote history, reorder) | Valuable | Repeat buyers; modest cost on Supabase Auth |
| Resource hub (guides) | Valuable | Existing content has SEO value |
| Sample request | Valuable | Normal pre-purchase step in this niche |
| Wishlist | Unnecessary | Replaced by persistent quote basket |
| Online card payments | Optional (`FUT`) | Architecture-ready, not built |
| Live chat | Optional (`FUT`) | WhatsApp deep link first |
| Reviews/ratings | Unnecessary | Not a B2B pattern for medical devices; certs are the proof |

---

## 4. Audiences & intent

| Group | Context & need | Needs before acting | Objections | Device | Desired action |
|---|---|---|---|---|---|
| **A. Distributor / importer (UK, EU, Middle East, Africa)** | Sourcing a range at volume | Certs (ISO 13485, CE/UKCA, MDR status), MOQ, lead time, Incoterms, private-label terms | "Can this factory pass our audit?" | Desktop | Quote basket → RFQ |
| **B. Hospital / clinic procurement** | Replace/expand instrument sets | Exact spec (size, grade, sterile/non-sterile), packaging, documents | Sterility, traceability | Desktop + mobile | Quote or sample request |
| **C. Private-label brand owner** | Own-brand instruments | OEM capability, packaging/branding, QA | IP, quality consistency | Desktop | Private-label enquiry |
| **D. Domestic clinician / small clinic (Pakistan)** | Buy a few instruments quickly | Price, availability, delivery time | Trust, fake-order fear | Mobile-first | **COD order** |
| **E. Staff (sales, catalog, ops)** | Run the business daily | Fast lists, bulk edits, clear statuses | Tool friction | Desktop | Admin tasks |

**Journey spine (all groups):** *Awareness* (search for an instrument or manufacturer) → *Consideration* (category, spec scan) → *Evaluation* (certs, QA, documents) → *Conversion* (quote or COD) → *Follow-up* (status page, thread, order tracking) → *Retention* (account, reorder from quote history).

---

## 5. Product vision & KPIs

**Vision:** *A catalog that reads like an engineering drawing and behaves like a procurement tool — calm, exact, and unmistakably a manufacturer.*

| Objective | KPI (targets are **hypotheses** to calibrate after 60 days of data) |
|---|---|
| More qualified quotes | Quote-request conversion rate from PDP views; quotes per week |
| Faster buyer confidence | Certificates page → quote path rate; time-to-first-quote-click |
| Domestic COD orders | COD orders confirmed ÷ placed (target tracks fake-order rate) |
| Operational efficiency | Median time from quote submitted → first staff response |
| Technical quality | Core Web Vitals pass on mobile (LCP < 2.5 s, INP < 200 ms, CLS < 0.1); WCAG 2.2 AA audit pass |
| Organic reach | Indexed product/category pages; impressions for category and manufacturer queries |

---

## 6. Strategy

### 6.1 Business & conversion model
- **Two commerce lanes, one basket.** The buyer adds instruments to a single **Quote Basket**. From there: **Request Quote** (all buyers, default) or **Order with COD** (only when every line is `public`-priced, COD-eligible, and the delivery address is in Pakistan).
- **Primary CTA everywhere:** *Request a Quote.* Secondary: *Browse instruments*, *Download catalog*.
- **Friction control:** quotes need email + items only; everything else optional. No account required; a magic-link status page replaces forced signup.
- **Trust reinforcement:** certification strip on hero, PDP and quote form; response-time promise; factory/location proof near every CTA.

### 6.2 Opportunities (Norm → Gap → Change → User benefit → Business benefit → Implementation)

| # | Current norm | Gap | Proposed change | User benefit | Business benefit | Implementation |
|---|---|---|---|---|---|---|
| 1 | Product pages show photo + title | No spec data | Spec table (SKU, length mm/in, grade, material, sterility, tip) + documents | Buyer can qualify without emailing | Fewer low-quality enquiries | `products` columns + facet tables; spec component |
| 2 | "Book Appointment" | Wrong mental model | Add to Quote / Request Quote / Request Sample | Matches procurement | Cleaner pipeline | Quote module (§10.4) |
| 3 | Dropdown filters, no counts | Slow narrowing across 758 SKUs | Faceted search with counts, chips, URL state, table view | Find SKU in seconds | Higher quote-add rate | Postgres facet RPC + TanStack Router search params |
| 4 | Certificates as logos | Unverifiable | Certificate records (body, number, scope, validity, PDF) | Trust | Shorter sales cycle | `certificates` table + admin expiry alerts |
| 5 | Guides hidden under "Sustainability" | Lost SEO | Resources hub with proper taxonomy | Education + discovery | Organic traffic | `articles` table, redirects |
| 6 | Empty "Global Presence" | Missing proof | Real export-market map | Credibility | Distributor leads | Static SVG map + data |
| 7 | Generic hex banners | No identity | "Calibrated" art direction (ruler/dimension motif) | Memorable | Brand distinctiveness | Brand Theme doc |

---

## 7. Information architecture

### 7.1 Website sitemap (purpose of each page)

```
/                              Home — position, proof, route to catalog/quote
/products                      All instruments — faceted catalog (758+ SKUs)
/categories/$slug              Category — intro copy + filtered catalog (28 categories)
/products/$slug                Product detail — spec, docs, add to quote / COD
/search                        Search results (also command-palette)
/solutions                     Solutions overview (single-use, triple-forged, electrosurgical, coated)
/solutions/single-use          Single-use (SUSI) & MDR  ← merges /solutions + /mdr content
/private-label                 Private label & OEM  ← new, from "Our Strategies"
/quality                       Quality assurance — process, inspection, documents
/quality/certifications        Certificate wall (verifiable records)
/quality/research-development  R&D
/company                       About — mission, timeline, values, locations
/company/sustainability        Sustainability hub
/company/responsibility/$slug  CSR: ethical manufacturing, child-labour policy, breast-cancer awareness
/resources                     Resource hub (guides)
/resources/$slug               Guides: electrosurgery, types of instruments, care & sterilization
/contact                       Contact (inquiry form, locations, hours)
/quote                         Quote builder (basket → request)
/quote/submitted/$number       Confirmation
/quote/status/$token           Magic-link status + message thread
/cart                          Basket (COD lane) — same store as quote basket
/checkout                      COD checkout
/order/confirmation/$number    Order confirmation
/order/status/$token           Magic-link order tracking
/account                       Orders · quotes · addresses · profile     (auth)
/login /signup /forgot-password /reset-password /auth/callback
/terms /privacy /shipping-returns /cookies
/sitemap.xml /robots.txt /404 /500
```

**Redirects (`MVP`, SEO-critical):** old URLs → new equivalents (e.g., `/mdr` → `/solutions/single-use`; the six Sustainability subpages → their new homes). Final map requires a crawl of the live site (`P0-05`).

### 7.2 Navigation
- **Header:** logo · **Products** (mega-menu) · **Solutions** · **Quality** · **Company** · **Resources** · search icon (⌘K) · quote-basket icon with count · **Request Quote** button (primary).
- **Mega-menu (Products):** the 28 categories regrouped by clinical specialty so it's scannable. *Recommendation (to be confirmed by the client's product team):*
  - **Cutting & Dissecting** — Scissors & Shears · Knives & Scalpel (merge with Knives & Blades and Scalpel) · Chisel & Osteotome · Rongeurs · Cutters & Pliers · Punches & Snare · Raspatory
  - **Holding & Clamping** — Forceps · Clamps · Needle Holders · Hooks · Extractors
  - **Exposure & Access** — Retractors · Elevators · Dilators · Mirrors · Tongue Depressor · Lid Plate · Suction Tubes
  - **Probing & Measuring** — Probes · Sounds · Calipers · Curettes · Biopsy Instruments · Hammers & Mallets · Instrument Accessories
  - Right column: featured product-line cards (Triple Forged, Single-Use, Electrosurgical).
  - Taxonomy cleanup is a content task, not a code task (`P0-06`).
- **Mobile:** full-screen sheet; sections as accordions; persistent bottom bar on PDP (Add to Quote).
- **Footer:** brand + one-line promise · Products · Company · Resources · Contact block (both locations, hours, emails) · certification strip · legal links. **Breadcrumbs** on all depth-≥2 pages (JSON-LD).

### 7.3 Contextual paths
PDP → same-category and "requested together" products · category → sibling categories · guides → relevant categories · every page ends in a quote CTA.

---

## 8. Page specifications (key templates)

Each spec follows: **Goal → hierarchy → sections → interactions → conversion → states → edge cases**. Section heights follow §9.

### 8.1 Home — *"Precision, forged in Sialkot."* (8 sections)

| # | Section (target height) | Purpose | Content | Interaction & motion (purposeful) |
|---|---|---|---|---|
| 1 | **Hero** (96svh) | Position + route | Left-aligned editorial headline; one hero instrument "plate" with dimension callouts; CTAs *Browse instruments* / *Request a quote*; 4svh strip shows the certification ticker as a scroll cue | GSAP timeline: headline line-mask reveal → plate settles → ruler ticks draw. Pointer tilt (±3°, `quickTo`). Scroll: plate drifts up 8%, callouts fade |
| 2 | **The Range** (96svh) | Category discovery | 28 categories as a large typographic **index list** with counts; cursor-following instrument plate preview | Hover/focus row → plate crossfades (Framer `AnimatePresence`); rows stagger in (GSAP). Mobile: snap carousel of cards |
| 3 | **Triple-Forged craft** (pinned, 96svh viewport × 4 steps) | Differentiate | Material → Forging → Finishing → Inspection; one instrument with highlighted zones | GSAP ScrollTrigger pin + scrub through 4 steps; progress ruler; each step swaps copy + highlight. Reduced motion: stacked static steps |
| 4 | **Evidence** (96svh) | Trust | Certificate "ID tags" from DB (name, body, number, validity) | Hover/focus flips tag to details; staggered rise-in |
| 5 | **Solutions lanes** (96svh) | Qualify | Single-use / Reusable / Electrosurgical comparison tabs (grade, sterility, use) | Framer shared-layout tab indicator; content crossfade |
| 6 | **Private label & export** (96svh) | Distributor pull | Real world map, Sialkot origin, export-market arcs, OEM steps | GSAP `drawSVG`-style stroke arcs on enter; market dots reveal on hover |
| 7 | **Resources** (auto, ≤96svh) | SEO + education | 3 latest guides | Card lift (transform only); image reveal on enter |
| 8 | **Quote band + footer** (auto) | Convert | Mini form (email + need) → `/quote`; two locations; footer | Field focus states; success toast via Framer |

*Why this order:* position → breadth → why-us → proof → fit → scale/OEM → education → action. Sections differ in layout deliberately (index list, pinned story, tag wall, tabs, map) to avoid repeated card formulas.

### 8.2 Product listing / category
- **Goal:** narrow 758 SKUs to the right 1–5 and add them to the quote basket.
- **Hierarchy:** category title + intro (collapsible) → toolbar (search · sort · view toggle · results count) → **facet rail** (11 facets with counts; mobile = bottom sheet) → applied-filter chips → results.
- **Views:** *Grid* (plates) and *Table* (SKU · name · length · grade · sterility · MOQ · qty input · add) — procurement mode.
- **Behavior:** all state in the URL (validated search params); 24 per page with real pagination URLs; keyboard-operable facets; skeleton → results; no layout jump on filter.
- **States:** empty (suggest removing last filter + "can't find it? request a custom instrument"), error (retry), loading (skeleton plates).
- **SEO:** category pages indexable; multi-facet URLs canonicalize to the category (or `noindex`).

### 8.3 Product detail
- **Hierarchy:** breadcrumb → **specimen plate gallery** (zoom, 3–6 images, dimension overlay) → title + SKU → **key spec strip** → variants (size) → **Add to Quote** (primary) / **Order with COD** (only if eligible) / Request Sample / WhatsApp → full spec table → certifications → documents → "requested together" → related.
- **Mobile:** sticky bottom action bar; gallery swipe; spec table collapses to definition list.
- **States:** out of stock (COD hidden, quote stays), discontinued (suggest successor), missing images (neutral plate placeholder with SKU).
- **SEO:** `Product` JSON-LD; `offers` only when a public price exists.

### 8.4 Quote builder — see §10.4. COD checkout — see §10.3.

### 8.5 Certifications
Grid of certificate cards from `certificates` (logo, issuing body, number, scope, validity, PDF). Filter by region (UK/EU/US/ISO). Expired/expiring items are hidden or flagged automatically from the validity date.

### 8.6 Company
Hero statement → mission → **scroll-driven milestone ruler** (2007 → 2021 + future items) → values → locations. Motion: the ruler line draws as you scroll; milestones snap-activate.

### 8.7 Contact
Inquiry type selector (General · Quote follow-up · Sample · Private label · Careers/Other) → form (name, company, email, phone, country, message, optional file) → locations/hours/emails alongside. Turnstile; success state keeps the reference number.

### 8.8 Resources / CSR articles
Editorial template: sticky table-of-contents (desktop), reading progress, related products rail, share. Authored via the admin content editor.

---

## 9. Viewport system (`96svh`)

**Rule:** a *major section* is composed to a **96svh** frame; the remaining **4svh** shows the next section's top rule + ruler ticks, so every scroll position signals "more below".

| Section type | Behavior |
|---|---|
| **Frame sections** (hero, story, evidence, solutions, map) | `height: var(--section-h)` (=`96svh`) on desktop/tablet-landscape, with `min-height: 40rem` safeguard on short viewports (content then grows; no clipping) |
| **Flow sections** (listings, tables, forms, articles, footer) | Natural height; **never** stretched to 96svh |
| **Pinned sections** | One 96svh frame pinned; scroll distance = steps × 60svh |
| **Mobile (< 768 px)** | Only hero and pinned story keep the frame; others use content height so nothing feels compressed |
| **Fixed header** | Overlays; frame content respects `--header-h` via padding, not by shrinking the frame |

**Implementation contract:** one CSS custom property `--section-h: 96svh` and two utilities — `section-frame` and `section-flow` — defined once in the design system; no page may hardcode a height. **Do not force 96svh when it hurts usability** (long forms, tables): such sections use `section-flow`.

---

## 10. Functional requirements

### 10.1 Catalog, search, filtering `MVP`
- Categories (hierarchical, 28 initial), 11 filterable facets (admin-managed), full-text search (name, SKU, tags) with typo tolerance (Postgres `tsvector` + `pg_trgm`). 758 SKUs does **not** need an external search engine.
- Facet counts update with the current filter set. Sort: relevance, name, length, newest.
- Command palette (`⌘K` / `/`) for instant product and page search `NOW`.
- Product data: SKU, name, slug, short/long description, primary + secondary categories, length (mm and in), weight, grade, material, sterility, tip style/type, style, brand, family, application, tags, images (3–6), documents, certifications, MOQ, pack size, lead time, `price_mode` (`public` | `quote_only`), `cod_eligible`, status (`draft` | `active` | `archived`), SEO fields.
- **Variants** (size etc.): schema supports them from day one (every product has ≥1 variant; inventory and order lines reference variants). Multi-variant UI `NOW`; the 758 existing size-in-title products import as single-variant products `MVP`.

### 10.2 Basket (shared by quote and COD) `MVP`
- Client-side store persisted to `localStorage` (guest) and synced to the account on login `NOW`.
- Line: variant, quantity (respecting MOQ/pack size), note. Drawer (Framer) + full page.
- **Server revalidation** of every price/eligibility on submit — the client never decides price.

### 10.3 COD checkout `MVP`
1. **Gate:** COD button appears only if every line is `public` price + `cod_eligible` + in stock, and the destination is in a COD-enabled delivery zone. Otherwise the UI explains why and offers *Request Quote* with the same basket.
2. **Single-page, 3-block checkout** (accordion): *Contact* (name, mobile with PK validation, optional email) → *Delivery* (province, city → zone fee, address, notes) → *Review & confirm* (COD terms, total payable on delivery).
3. **Order creation** (server function): Turnstile verify → Zod validation → re-price → check stock → create `orders` + `order_items` in one transaction → reserve stock → write `order_status_history` → enqueue confirmation email → return order number (`WR-YYYY-NNNNNN`).
4. **Statuses:** `pending_confirmation` → `confirmed` → `packed` → `dispatched` → `delivered` → `cod_collected` → `remitted` (plus `cancelled`, `returned`, `failed_delivery`). `payment_status`: `cod_pending` / `collected` / `remitted` / `refunded`.
5. **Fraud/abuse controls (COD-specific):** staff confirmation call (status gate before packing), Turnstile, per-IP/phone rate limits, duplicate-order detection (same phone + items in 24 h), per-order max value setting.
6. **Idempotency:** client sends an idempotency key; double-submit returns the same order.
7. **Extensibility:** payment is an interface (`PaymentMethod`: `cod` today). Adding a provider later means a new method + webhook route + `payments` rows — no checkout rewrite (`payments` table exists from day one with one `cod` record per order).
8. **Confirmation page + magic-link tracking** (no login needed).

### 10.4 Quote workflow `MVP`
**Customer side**
- Entry points: PDP, table view, basket, nav, contact, private-label page.
- Quote types: *Product RFQ* · *Sample request* · *Private label / OEM* · *Custom instrument*.
- Fields: items (qty, target price optional, note) · buyer type · company · name · email · phone/WhatsApp · country · destination port/city · preferred Incoterm (FOB / CIF / C&F / EXW, optional) · required certifications · sterile/non-sterile · target date · attachments (PDF/PNG/JPG, ≤ 10 MB, ≤ 5 files; artwork for private label) · consent · Turnstile.
- On submit: reference number `Q-YYYY-NNNNNN`, confirmation email, **status page via magic link** with message thread; response-time promise from settings.
- Account holders also see quotes in `/account`.

**Staff side**
- Pipeline statuses: `submitted` → `in_review` → `quoted` → `negotiating` → `accepted` | `declined` | `expired` → `converted` (to order).
- Quote editor: set unit price per line, MOQ, validity date, lead time, Incoterm, terms; **generate PDF quotation**; send by email; internal notes (hidden from customer); assign owner; SLA timer; thread with customer; attachments.
- Convert accepted quote → order (domestic COD or manual order for export) `NOW`.

### 10.5 Accounts `NOW`
Email + password, magic link, optional Google. Profile, addresses, order history, quote history, "reorder from quote". Guests are first-class — accounts are never required.

### 10.6 Content & forms `MVP`
Contact/inquiry form, newsletter (double opt-in) `FUT`, legal pages from admin, resources articles with rich-text/MDX blocks, certificates, locations, home-page copy blocks, promotions banners (date-scheduled).

### 10.7 Transactional communications
Email via a transactional provider (open question Q6): quote received, quote sent, quote status change, order received, order status changes, staff alerts (new quote/order, low stock, expiring certificate). Outbox table with retry. SMS/WhatsApp `FUT`.

---

## 11. Admin panel

### 11.1 Design decision — **Direction B ("Bazar"), improved**

| Criterion | A — "Fusion" (dark sidebar, 4 saturated gradient KPI cards) | B — "Bazar" (light shell, KPI cards with sparklines) | Winner |
|---|---|---|---|
| Domain fit | Generic analytics (page views, bounce rate, traffic) | **Commerce-native**: orders, products, inventory, customers, product sales, top products, sales by country | B |
| Information hierarchy | Four equal-weight color blocks compete with the chart | KPI → trend chart → ranking → breakdowns; clear reading order | B |
| Visual restraint | Pink/purple/blue/orange gradients, colored status pills in 5 hues (the "template dashboard" signature) | Single accent, color used for data only | B |
| Navigation | Long mixed menu (Page, Application, Authentication, Components, Forms…) — UI-kit sitemap | Short task-oriented menu: Dashboard, Orders, Products, Inventory, Customer, Manage User, Settings | B |
| Useful ideas to keep | **Order table with status pills, invoice columns, row actions**; activity timeline; date-range tabs | Sparkline deltas; country map; top-products card; date + widget controls | both |
| Weaknesses | Gradient KPI cards read as generic; no product context | Very large radii (~32 px) and floating shell waste space; messages/balance/comment widgets are irrelevant here | — |

**Decision:** adopt **B's structure** (task-oriented commerce IA, sparkline KPI row, trend + ranking layout, geography widget) and **A's best operational pieces** (dense order table, status pills, activity timeline). **Deliberate departures** so it doesn't look like either template:
1. **Ink sidebar** (not light, not A's neutral black) using the brand's `ink` scale — ties admin to the dark sections of the public site.
2. Radius reduced to **8 px** (per `download.md`'s radius token) — denser, more tool-like.
3. KPI cards use **sparklines in one hue + a delta chip**; no gradient fills.
4. Status pills are **semantic only** (5 meanings, not decoration).
5. Widgets re-purposed for this business: *Top countries by sales* → **Quote requests by destination country**; *Top selling product* → **Most-requested instruments**; messages/comments → **Open quote threads**.
6. Type: **Inter Tight** (as per `download.md`) with `tabular-nums` for all figures; spec data in mono.

### 11.2 Admin information architecture (`/admin/*`)

| Group | Pages | Tag |
|---|---|---|
| **Overview** | Dashboard | MVP |
| **Commerce** | Orders (list, detail, COD tracking) · Quotes (pipeline, detail/editor, thread) · Customers (list, profile, history) | MVP |
| **Catalog** | Products (list, create/edit, bulk edit) · Categories (tree) · Attributes/Facets · Media library · **CSV importer** | MVP |
| **Stock** | Inventory (levels, low-stock, adjustments + ledger) | NOW |
| **Content** | Certificates · Articles/Resources · Pages (legal/about) · Home blocks · Promotions · Locations | MVP (certificates, legal) / NOW (rest) |
| **System** | Settings (company, COD zones & fees, quote SLA, emails, SEO defaults) · Team & roles · Audit log | MVP (settings, team) / NOW (audit UI) |

### 11.3 Module requirements (summary)

**Dashboard `NOW`** (shell + KPIs `MVP`): KPI row (revenue COD collected, orders, open quotes, quotes won rate) with sparklines and period delta; trend chart (orders & quotes, date range); most-requested instruments; destination-country map; low-stock alerts; certificate-expiry alerts; recent activity from `audit_log`; date range + compare toggle.
**Products `MVP`:** TanStack Table (server-side pagination/sort/filter, column chooser, saved views, row selection, bulk status/category/price-mode), create/edit with tabs (General · Specs · Variants & Stock · Media · Documents · SEO), drag-reorder images, autosave drafts, archive instead of delete (hard delete only when never ordered).
**Categories `MVP`:** tree with drag-and-drop, intro copy (SEO), image, product counts.
**Orders `MVP`:** filter by status/date/zone/payment; detail with timeline, customer, address, items, COD panel (courier, tracking, collected amount/date, remitted date), status transitions with validation, print packing slip/invoice PDF, internal notes.
**Quotes `MVP`:** pipeline (table + kanban toggle), SLA badges, editor with line pricing, PDF, thread, convert-to-order `NOW`.
**Customers `NOW`:** list, profile with orders/quotes, notes, merge duplicates `FUT`.
**Inventory `NOW`:** per-variant on-hand / reserved / reorder point; adjustments with reason; movement ledger; low-stock queue.
**Access control `MVP`:** roles — `owner`, `admin`, `sales`, `catalog_manager`, `content_editor`, `viewer`; permission matrix per module (read/write/delete/export). Owner/admin require TOTP MFA.
**Admin UX rules:** keyboard-first (command palette, table row navigation, `?` shortcut sheet), optimistic updates with undo toast, every destructive action confirmed in a dialog naming the object, unsaved-changes guard, empty states with next-action buttons, responsive: tables → card lists < 768 px, sidebar → drawer.

---

## 12. Supabase architecture

### 12.1 Stack decisions (Requirement → Constraint → Candidate → Choice → Reason → Tradeoff)

| Area | Choice | Reason | Tradeoff |
|---|---|---|---|
| Database | Supabase Postgres | Relational model fits catalog/orders; RLS; SQL for facets | Faceted counts need careful indexing/RPC |
| Auth | Supabase Auth (email/password, magic link, optional Google); staff roles via **custom access-token hook** writing `app_role` into the JWT | Role cannot be edited by the user (unlike `user_metadata`) | Hook adds one SQL function to maintain |
| Storage | Buckets: `product-media` (public read), `documents` (public read: datasheets/certs), `quote-attachments` (private, signed URLs) | Right visibility per asset type | Image transforms on Supabase may need a paid plan → use **Cloudflare Image Resizing** in front |
| Server logic | **TanStack Start server functions** on Cloudflare Workers using the Supabase **service role** only inside server code; plus a few Postgres RPCs/triggers | Keeps secrets server-side; validated entry points for public writes | Two places hold logic → keep rule: *money/stock/state transitions live in SQL functions* |
| Search | Postgres FTS + `pg_trgm` | 758 SKUs | Revisit at >50k SKUs |
| Realtime | Supabase Realtime on `orders`/`quotes` for admin badges `NOW` | Live inbox | Only subscribe in admin |
| Background | `email_outbox` + Supabase cron/Edge Function (or Cloudflare Cron Trigger) | Reliable emails | Small ops surface |

### 12.2 Data model (entities & key relations)

```
auth.users 1─1 profiles
auth.users 1─0..1 staff_members ─ staff_roles ─ roles ─ role_permissions
customers (0..1 → auth.users) 1─* addresses
categories (self-parent) *─* products   (primary_category_id + product_categories)
products 1─* product_variants 1─1 inventory_levels
products 1─* product_images · product_documents · product_certificates(*─* certificates)
facet_types 1─* facet_values *─* products   (Family, Application, Size, Style, Tip Style, Tip Type, Brand, Grade, Sterility, Material)
orders 1─* order_items(variant snapshot) · order_status_history · payments(method='cod') · cod_collections
quotes 1─* quote_items · quote_messages · quote_attachments · quote_status_history
inventory_movements (ledger: variant, delta, reason, ref order/quote/adjustment)
articles · pages · site_blocks · promotions · locations · certificates
store_settings (key → jsonb) · delivery_zones (province/city, fee, cod_enabled, free_over)
inquiries (contact form) · email_outbox · audit_log
```

**Key columns & rules**
- `products`: `price_mode`, `price_pkr` (nullable), `moq`, `pack_size`, `cod_eligible`, `status`, `search tsvector` (generated), `deleted_at`.
- `orders`/`quotes`: human-readable numbers from sequences; **customer and address snapshotted as JSON** at creation; totals stored (never recomputed from live prices).
- `order_items`/`quote_items`: snapshot of name, SKU, price at the time.
- Enums for statuses; `CHECK` constraints for non-negative stock/qty; FKs with `ON DELETE RESTRICT` for anything referenced by orders.
- `audit_log`: written by triggers on products, categories, orders, quotes, settings, certificates, roles (actor, action, entity, diff).

### 12.3 Authorization & RLS
- **Default deny** on every table.
- **Public (anon) read** only through views/policies exposing active, non-deleted catalog rows, published articles/pages, valid certificates, active promotions, locations, public settings.
- **Public writes** (orders, quotes, inquiries) **never go direct to tables**; they pass through server functions (Turnstile + Zod + rate limit) that call SQL functions (`place_cod_order`, `submit_quote`). Anonymous inserts are not granted.
- **Customers** can `select` their own rows (`customers.user_id = auth.uid()`); magic-link views use a hashed token, returned only by server function.
- **Staff** access via `has_permission('module.action')` reading the JWT `app_role` + `role_permissions`; write policies per module.
- **Service role** only in Worker server code; never exposed to the client bundle.
- RLS test suite (pgTAP or SQL tests) is a release gate (`P3-09`).

### 12.4 Validation & error handling
Shared **Zod** schemas (client form + server function + admin) · DB constraints as last line · typed error envelope `{ code, message, fieldErrors? }` · user-safe messages, detailed server logs · all server functions idempotent where money/stock is involved · structured logs → error tracker.

### 12.5 Migration `MVP`
CSV/JSON **importer** (admin + CLI): map WooCommerce export → products, categories, facets, images; image fetch → resize → upload; dry-run report; slug collision handling; redirect-map generation. Taxonomy cleanup list produced in `P0-06`.

---

## 13. Frontend architecture

### 13.1 Stack (all user-mandated; roles defined to prevent overlap)
| Tech | Role |
|---|---|
| **TanStack Start** (React + TypeScript, Vite) | SSR, file-based routing (TanStack Router), server functions, deployed to Cloudflare Workers |
| **TanStack Query** | Server-state cache (catalog, admin lists) |
| **TanStack Table / Form / Virtual** | Admin tables, forms, long lists |
| **Tailwind CSS v4** | The only styling system (CSS-first `@theme`) |
| **shadcn/ui + Radix UI** | Accessible primitives and the base component set |
| **Skiper UI** | Selective motion-ready components (copied in, restyled to tokens) — only where it beats a bespoke build |
| **GSAP** (+ ScrollTrigger, SplitText) | Hero, pinned story, scroll-linked, sequenced timelines |
| **Framer Motion** (`motion/react`) | Component/state transitions (dialogs, drawers, tabs, menus, toasts, shared layout) |
| **Lenis** | Smooth scroll, public site only, wired to GSAP's ticker |
| **Lucide** | Single icon set |

> **Risk R1:** verify current TanStack Start + Cloudflare Workers adapter guidance and version stability at kickoff (`P2-01`). The architecture below is router-agnostic enough to fall back to TanStack Router + Vite SPA/SSR-lite if a blocker appears.

### 13.2 Folder structure (feature-first)
```
src/
  routes/                  # TanStack file routes (public, account, admin layouts)
  features/                # catalog, cart, quote, checkout, account, content, admin/*
  components/
    ui/                    # shadcn primitives (restyled via tokens)
    patterns/              # shared composites: SpecTable, CertTag, SectionFrame, RulerEdge, PlateImage…
    motion/                # Reveal, SplitHeading, PinnedStory, MagneticLink (thin wrappers)
  lib/                     # supabase clients, zod schemas, formatters, seo, motion tokens
  server/                  # server functions, payment interface, email, rate-limit
  styles/                  # see 13.3
supabase/                  # migrations, seed, tests, edge functions
```

### 13.3 CSS architecture (the "no CSS mess" contract)
1. **Tailwind v4, CSS-first.** Tokens live in one file as `@theme` variables (colors, type scale, radii, shadows, spacing, durations, easings). **No raw hex or magic numbers anywhere else.**
2. **Four small style files, each with one job** (≤ ~150 lines each):
   - `styles/tokens.css` — `@theme` + `[data-theme="site"|"admin"]` scopes
   - `styles/base.css` — resets, `:focus-visible`, typography defaults, reduced-motion
   - `styles/utilities.css` — `@utility` classes for **layout/pattern primitives**: `section-frame`, `section-flow`, `container-page`, `eyebrow`, `ruler-edge`, `spec-row`, `plate`
   - `styles/vendor.css` — Lenis/GSAP/third-party overrides only
3. **Component variants live in TypeScript** via `class-variance-authority` (`button.tsx`, `badge.tsx`…). Component styling never goes into a global stylesheet.
4. **Separate classes for reusable patterns** = the `@utility` set + CVA variants; one-off layouts use plain utilities in JSX.
5. **Enforcement:** `prettier-plugin-tailwindcss`, an ESLint Tailwind plugin (no conflicting/duplicate classes, no arbitrary values outside an allow-list), `stylelint` on the four files, CI fails on violations. Arbitrary values (`w-[413px]`) require a code-review exception.
6. **Two themes, one token set:** `data-theme="site"` and `data-theme="admin"` remap surfaces/density; same palette and type family.

### 13.4 Component system
Reusable set (build once): Navbar · MegaMenu · AnnouncementBar (optional) · Footer · SectionFrame · Button · Badge · Tabs · Dialog · Drawer · Dropdown · Command · Input/Select/Combobox/Textarea/FileDrop · FormField · Toast · Breadcrumb · Pagination · Skeleton · EmptyState · ErrorState · ProductPlate (card) · ProductTable · FacetRail · FilterChips · SpecTable · Gallery · CertTag · QuoteDrawer · StepAccordion (checkout) · Timeline (milestone ruler) · DataTable · StatCard (sparkline) · StatusPill · PageHeader (admin). **Rule:** a component is created only when used in ≥2 places or required by a11y complexity.

---

## 14. Motion requirements

### 14.1 Roles (no overlap)
| Layer | Owns | Never used for |
|---|---|---|
| **GSAP** | Section timelines, pinned/scrubbed scroll, SplitText reveals, SVG draw, pointer `quickTo` | Dialogs, menus, toasts, route transitions |
| **Framer Motion** | Mount/unmount, shared layout, drawers, tabs, popovers, list reorder, toasts | Scroll scrubbing |
| **Lenis** | Smooth scroll (public site only) | Admin; any scroll container inside dialogs (`data-lenis-prevent`) |
| **CSS transitions** (Tailwind) | Hover/focus colors, simple transforms | Anything sequenced |

### 14.2 Integration contract
- One `useLenis` provider: `lenis.on('scroll', ScrollTrigger.update)` and `gsap.ticker.add(t => lenis.raf(t*1000))` with `lagSmoothing(0)`; a **single** RAF loop.
- All GSAP in `useGSAP()` with scoped selectors and automatic cleanup (React strict-mode safe); `gsap.matchMedia()` for breakpoints and `prefers-reduced-motion`.
- Declarative hooks: `data-reveal="up|fade|mask"` + a `<Reveal>` wrapper so pages don't hand-roll timelines.
- Route change: `ScrollTrigger.killAll()` for the leaving page, `refresh()` after images/fonts settle; Framer `LazyMotion` (`domAnimation`) to keep its bundle small.
- Page transitions: a short opacity/translate on the outlet, or the View Transitions API where supported; **never blocks interaction**, max 300 ms.
- Tokens: `--dur-instant: 300ms` (from `download.md`), plus `--dur-fast 150`, `--dur-slow 700`, `--dur-story 1100`; easings `out-expo`, `in-out-quart`. No bounce/elastic.

### 14.3 Per-section motion standards
Every major section specifies **entry · scroll · hover/focus · transition/state-change · exit** (Home table in §8.1; template in the Brand Theme doc §10). Hover has a **focus-visible equivalent** and a **touch alternative** (tap states, no hover-only content).

### 14.4 Reduced motion & performance
`prefers-reduced-motion`: Lenis off, pinned scrubs → static stacked layout, reveals → instant, no parallax/tilt. Animate only `transform`/`opacity`; `will-change` set transiently; images dimensioned (no layout shift); animation code is route-split; hero animation starts after first paint; < 16 ms frame budget checked in profiling task `P8-06`.

---

## 15. Non-functional requirements

### 15.1 Responsive
Breakpoints: `sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1536`. Meaningful changes (not shrinking): mega-menu → sheet; facet rail → bottom sheet; table view → stacked rows; PDP sticky action bar; checkout single column; admin sidebar → drawer, tables → cards, charts reduce series/labels. Large-desktop: max content width 1440 with wider gutters; hero scales by `svh` and clamps.

### 15.2 Accessibility (target **WCAG 2.2 AA**)
Keyboard-first; visible `:focus-visible` rings (never removed); target size ≥ 24 px (44 px on touch primaries); skip link; landmarks; labelled forms with inline + summary errors; `aria-live` for toasts/results count; modal focus trap + return; accessible tables; no information by color alone; contrast per the verified token pairs in the Brand Theme; pinned/animated sections have a fully readable static equivalent; Lenis never breaks anchor links, find-in-page or keyboard scrolling. **Every component documents the 7 states from `download.md`:** default · hover · focus-visible · active · disabled · loading · error. Testable acceptance: axe CI + manual keyboard pass + screen-reader pass (NVDA/VoiceOver) per page template.

### 15.3 SEO
SSR for all public routes · route `head()` for title/description/canonical/OG/Twitter · JSON-LD (`Organization`, `BreadcrumbList`, `Product`, `Article`, `ContactPage`) · `sitemap.xml` generated from DB (split by type) · `robots.txt` (admin/account/checkout `noindex`) · clean, stable slugs · 301 map from old URLs · image `alt` required in admin · category intros as unique copy (no thin pages) · filtered URLs canonicalized · hreflang `FUT`. Priority intents (qualitative, **no invented volumes**): "surgical instruments manufacturer Pakistan", "triple forged / single-use surgical instruments", "private label surgical instruments", instrument-name long-tails (e.g., "Adson forceps 12 cm", "Alexander mastoid chisel").

### 15.4 Performance (budgets are targets)
LCP < 2.5 s, INP < 200 ms, CLS < 0.1 on mid-tier mobile/4G · initial JS for Home ≤ ~180 KB gz (GSAP/ScrollTrigger lazy after first paint) · admin is a separate code-split tree (no GSAP/Lenis) · responsive `srcset` + AVIF/WebP via Cloudflare Image Resizing · hero image preloaded with `fetchpriority="high"` · font subset + `font-display: swap` (self-hosted Inter Tight + mono) · TanStack Query caching + route loaders · edge cache for catalog/category HTML (`s-maxage` + `stale-while-revalidate`) with tag-based purge on admin publish · DB indexes on slug, category, facet joins, `tsvector`.

### 15.5 Security & privacy
RLS everywhere · service role server-only · secrets in Worker env, never client · Turnstile on contact/quote/checkout/auth · rate limits (Cloudflare rules + KV) · CSRF-safe server functions (same-site cookies, origin checks) · file upload allow-list, size caps, content-type sniffing, private bucket + signed URLs · admin: MFA, session timeouts, optional **Cloudflare Access** in front of `/admin` · audit log · dependency + secret scanning in CI · security headers (CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) · cookie/consent banner proportional to analytics used · PII minimization (phone/address only where needed) · backups: Supabase PITR (plan-dependent) + weekly export · privacy and terms pages.

### 15.6 Observability
Cloudflare Web Analytics or privacy-first analytics (open question) · error tracking (Sentry) · funnel events: `quote_add`, `quote_submit`, `checkout_start`, `order_placed`, `filter_use`, `cert_view` · uptime check · admin dashboard business KPIs from SQL views.

---

## 16. Deployment (Cloudflare)

- **Runtime:** Cloudflare Workers via Wrangler (TanStack Start Cloudflare target); static assets on Workers Assets/CDN; `wrangler.jsonc` with `dev`, `staging`, `production` environments.
- **Services:** Turnstile · KV (rate limits, small caches) · Image Resizing/Images · WAF + rate-limit rules · Cron Triggers (email outbox, expiry jobs) · optional R2 (large catalog PDFs) · optional Cloudflare Access for `/admin`.
- **Supabase:** separate projects for `staging` and `production`; migrations via CLI in CI; seed scripts; branching optional.
- **CI/CD:** GitHub Actions — typecheck, lint (TS + Tailwind + stylelint), unit, RLS tests, build, Playwright smoke on preview, axe checks, Lighthouse CI; preview deploy per PR; manual-approve production; automated rollback via previous Worker version.
- **Constraints to confirm:** Worker bundle-size and CPU limits on the chosen plan (a paid Workers plan is likely required — **Risk R2**); PDF generation must run without a headless browser (use `pdf-lib`-class libraries — **Risk R3**).
- **Domain/DNS/email:** DNS on Cloudflare; SPF/DKIM/DMARC for the mail provider.

---

## 17. MVP / NOW / FUTURE matrix

| Capability | MVP | NOW | FUT |
|---|:--:|:--:|:--:|
| Design system, tokens, CSS architecture, shared components | ✅ | | |
| Home (8 sections), About, Solutions, Single-Use/MDR, Quality, Certifications, Contact, Legal | ✅ | | |
| Catalog: categories, facets, search, listing (grid + table), PDP with spec table | ✅ | | |
| Quote basket + RFQ + status page + email | ✅ | | |
| COD checkout + order tracking + staff confirmation workflow | ✅ | | |
| Supabase schema, RLS, auth, storage, audit triggers | ✅ | | |
| Admin: orders, quotes, products, categories, certificates, settings, team/roles | ✅ | | |
| WooCommerce → Supabase importer + 301 redirects | ✅ | | |
| SEO foundation (SSR, meta, JSON-LD, sitemap) | ✅ | | |
| Private-label page, Resources hub, CSR pages | | ✅ | |
| Pinned craft story, map arcs, milestone ruler, full motion polish | | ✅ (hero + reveals are MVP) | |
| Accounts, reorder, basket sync | | ✅ | |
| Inventory module, dashboard charts/insights, audit UI, customers module | | ✅ | |
| Variants UI, PDF quotations, quote → order conversion | | ✅ | |
| Command palette, Realtime admin badges | | ✅ | |
| Online payments (card/bank), courier API integrations (TCS/Leopards/Trax-style) | | | ✅ |
| WhatsApp Business API, SMS | | | ✅ |
| Multi-language (e.g., Arabic/French), multi-currency | | | ✅ |
| Distributor portal with tiered pricing | | | ✅ |
| 3D/AR instrument viewer, dynamic OG images | | | ✅ |

---

## 18. Risks, assumptions, open questions

### 18.1 Risks
| ID | Risk | Mitigation |
|---|---|---|
| R1 | TanStack Start/Cloudflare adapter maturity | Spike in `P2-01`; keep routes/loaders standard; fallback plan documented |
| R2 | Workers plan limits (bundle size, CPU) | Choose paid plan; analyze bundle in CI |
| R3 | PDF quotation generation in Workers | `pdf-lib`-style generation; keep layout simple |
| R4 | **Product photography quality** — current images are small white cut-outs; the design relies on strong "plates" | Photo spec + shoot list for ~30 hero/category SKUs; auto-normalization (trim, pad, shadow) for the rest |
| R5 | **Data migration quality** — 758 products with size-in-title naming and overlapping categories | Importer dry-runs, taxonomy sign-off, spot audits |
| R6 | **Regulatory wording** ("FDA Approved", device classes, CE/UKCA scope) — medical-device claims are sensitive | Client/regulatory review of every claim; certificates carry numbers and scope; no claim without a document |
| R7 | COD abuse (fake orders) | Confirmation call gate, limits, duplicate detection |
| R8 | Motion overload hurting performance/accessibility | Per-section motion budgets, reduced-motion path, profiling task |
| R9 | Content volume (guides, copy rewrite) delays launch | Content owner named; MVP launches with existing copy edited, not rewritten |
| R10 | Redirect/SEO loss on cutover | Full crawl + 301 map + Search Console monitoring |

### 18.2 Open questions (only those that materially change the plan)
| ID | Question | Why it matters | Default if unanswered |
|---|---|---|---|
| Q1 | **Do you want public prices on any products?** | Controls COD eligibility and PDP layout | All `quote_only` |
| Q2 | Is COD for Pakistan only? Which cities/provinces and courier(s)? | Delivery zones, fees | Pakistan-wide, flat fee per zone |
| Q3 | Is "Wrangler Instruments UK" a real entity/market? | Naming, legal pages, regulatory copy | Treat as one brand; remove "UK" except where certified |
| Q4 | Can you provide the WooCommerce export and original image files? | Importer, photo quality | Scrape + upscale/normalize |
| Q5 | Are appointments real (e.g., expo/factory visits)? | "Book appointment" vs quote-only CTAs | Replace with *Request Quote* + optional *Book a call* |
| Q6 | Email/transactional provider and sender domain? | Deliverability, templates | Resend-class provider |
| Q7 | Staff team size and roles? | Roles matrix | `owner`, `sales`, `catalog_manager` |
| Q8 | Analytics preference and consent expectations? | Banner scope | Cloudflare Web Analytics (cookieless) |
| Q9 | Who owns content/photos and approves regulatory claims? | Schedule | Client-side owner named in P0 |

---

## 19. Final strategic summary

1. **What the original achieves:** presents a credible Sialkot manufacturer, its certifications and range, and lets visitors browse 758 instruments. It positions around single-use, triple-forged and private-label manufacturing for UK/EU healthcare supply.
2. **Retain:** category-led navigation, the 11-facet model, certification-first trust, the 2007–2021 timeline, private-label/distribution strategy, "Request a Quote", teal heritage.
3. **Redesign:** hero, home composition, PDP, certificates, timeline, global presence, inner-page banners, Sustainability/Resources IA, footer/contact flow.
4. **Visual direction:** *Calibrated* — an engineering-drawing/catalog-plate language: ink and bone surfaces, petrol teal, hairline rules, dimension callouts, mono spec labels. Details in `02-BRAND-THEME.md`.
5. **Admin design chosen:** **Direction B ("Bazar")**, improved — commerce-native IA, restrained color, sparkline KPIs — with A's order table and activity timeline; ink sidebar, 8 px radius, domain-specific widgets (§11.1).
6. **Brand/color:** evolve the measured original teal `#04788D` into a deeper **Petrol** family, paired with **Ink** and **Instrument Steel** neutrals and a sparing **Tungsten Gold** accent. Not purple/blue, no neon gradients. Contrast verified.
7. **How the architecture improves the product:** spec-grade data, real quote workflow, COD lane with abuse controls, certificate records, searchable/faceted catalog with counts, an admin that runs the business, SEO-ready SSR, edge-delivered.
8. **Motion split:** GSAP for sequenced/scroll storytelling; Framer for component state; Lenis for smooth scroll tied to GSAP's ticker; reduced-motion and performance budgets are first-class (§14).
9. **Viewport system:** `96svh` frame sections (hero, story, evidence, solutions, map) with a 4svh "next section" peek; flow sections stay natural height (§9).
10. **One ecosystem:** shared tokens and type; `data-theme` scopes tune density, surface and radius; ink/petrol/steel appear in both.
11. **Distinctive, not AI-generic:** one concept (calibration) drives layout, motif and motion; sections differ structurally (index list, pinned story, tag wall, map); real data (certificates, dimensions, locations) instead of filler metrics; no gradients/glass/blobs.
12. **Key risks/decisions:** photography quality (R4), data migration (R5), regulatory wording (R6), TanStack Start on Workers (R1/R2), and the pricing/COD scope answers (Q1–Q3).
