# Roadmap
### Wrangler Surgical Instruments — Webstore & Admin · v1.0

Phases are ordered by dependency and risk. Estimates are **working days for one senior full-stack developer who also does UI** (assumption); a 2-person team (dev + designer/frontend) compresses the calendar to roughly 60–65%. Treat estimates as planning ranges, not commitments — re-baseline after `P2` (the stack spike) and `P3`.

| Phase | Name | Est. days | Gate it unlocks |
|---|---|---:|---|
| P0 | Discovery & Content Audit | 5 | Design start, data import |
| P1 | Brand & Design System | 10 | UI build |
| P2 | Architecture & Setup | 6 | Everything technical |
| P3 | Supabase Foundation | 8 | Commerce + admin |
| P4 | Core Website | 15 | Public pages |
| P5 | Catalog & Commerce | 18 | Quote + COD |
| P6 | Admin Panel | 22 | Operations |
| P7 | Data Migration | 7 | Real catalog on staging |
| P8 | Motion & Interaction Polish | 8 | Signature experience |
| P9 | QA & Accessibility | 8 | Release candidate |
| P10 | Performance & SEO | 6 | Launch readiness |
| P11 | Deployment & Launch | 6 | Go-live |
| P12 | Post-launch | ongoing | Iteration |
| | **Total to launch** | **≈ 119** | ≈ 24 weeks solo · ≈ 15 weeks with two people |

**Parallelism:** P1 ∥ P2 (start the spike while design is underway) · P4 ∥ P3 after the first migrations · P6 starts once `P3-07` (RLS) and `P6-01/02` kits exist · P8 starts as soon as P4/P5 layouts are stable · P7 starts when P0-03 (export) is delivered.

**Milestones:** **M1** Design freeze (end P1) · **M2** Stack + schema proven (end P3) · **M3** Quote & COD end-to-end on staging (mid P5) · **M4** Admin runs a full order and quote lifecycle (end P6) · **M5** Real data on staging (end P7) · **M6** Release candidate (end P9) · **M7** Go-live (end P11).

---

## P0 — Discovery & Content Audit
**Objective:** lock scope and gather the inputs the build depends on.
**Deliverables:** approved PRD · answers to Q1–Q9 · asset inventory · WooCommerce export · competitor audit · URL inventory/redirect map · taxonomy sheet · regulatory-claims list · photo spec.
**Subtasks:** P0-00 … P0-08 (tracker).
**Dependencies:** client availability (the main external dependency).
**Expected outcome:** nobody has to guess pricing visibility, COD scope, entity naming, or product data shape.
**Completion criteria:** PRD signed off; Q1–Q3 answered (or defaults accepted in writing); export + logo + certificate PDFs received; taxonomy approved.

## P1 — Brand & Design System
**Objective:** turn "Calibrated" into approved designs and a token set.
**Deliverables:** finalized Brand Theme + tokens · type setup · contrast tests · wireframes · hi-fi Home (8 sections, desktop + mobile) · hi-fi Listing, PDP, Quote, Checkout · hi-fi Admin shell/dashboard/table/form · motion storyboards per section · component inventory with state matrix.
**Subtasks:** P1-01 … P1-10.
**Dependencies:** P0-01, P0-02, P0-08.
**Expected outcome:** a frozen visual system; every section has a 96svh composition and a motion spec.
**Completion criteria:** design review passed; every section has entry/scroll/hover/transition/reduced-motion defined; contrast automation green; client approves M1.

## P2 — Architecture & Setup
**Objective:** prove the stack and create a production-grade skeleton.
**Deliverables:** working TanStack Start on Cloudflare (staging) · repo with lint/format/test/CI · Tailwind v4 + shadcn + style architecture with enforcement · routing skeleton with error/pending/404 · environments & secrets · motion foundation (Lenis + GSAP + Framer providers).
**Subtasks:** P2-01 … P2-08.
**Dependencies:** none for P2-01; P1-01 for P2-03.
**Expected outcome:** every later task starts on rails; the TanStack-on-Workers risk (R1) is retired or a fallback is chosen.
**Completion criteria:** spike deployed and measured; CI green on a PR; style lint blocks a deliberate violation; reduced-motion path demonstrably disables Lenis/scrub.

## P3 — Supabase Foundation
**Objective:** a secure, tested data layer with business rules in SQL.
**Deliverables:** migrations · seed data · roles/permissions + JWT hook · RLS policies/views · storage buckets/policies · SQL functions (`catalog_search`, `place_cod_order`, `submit_quote`, transitions, stock) · pgTAP suite.
**Subtasks:** P3-01 … P3-11.
**Dependencies:** P2-05.
**Expected outcome:** the database enforces rules even if the app has bugs.
**Completion criteria:** all RLS/transition/stock/idempotency tests green; `catalog_search` returns facet counts for the seed set within target latency (< 100 ms locally on 758 rows).

## P4 — Core Website
**Objective:** all non-commerce public pages, built to the frame system with the signature hero.
**Deliverables:** app shell (nav, mega-menu, footer) · `SectionFrame` + ruler patterns · Home · About + milestone ruler · Solutions + Single-Use/MDR · Quality + Certifications · R&D · Contact (working form) · legal · responsive pass · (NOW) Private label, Resources hub + articles, Sustainability/CSR.
**Subtasks:** P4-01 … P4-13.
**Dependencies:** P1 design freeze, P2 setup, P3-05 (content tables) for DB-driven pages.
**Expected outcome:** a presentable, fast, accessible brand site with working contact flow.
**Completion criteria:** every page matches approved design at 4 breakpoints; Contact submits to Supabase + email; axe clean; Lighthouse mobile ≥ 85 on Home with hero motion enabled (target 90).

## P5 — Catalog & Commerce
**Objective:** browse → qualify → quote or COD.
**Deliverables:** listing + facets + counts + chips · grid and table views · categories with intros · search + command palette · PDP · basket · quote builder + status page · COD gate/checkout/confirmation/tracking · transactional emails · (NOW) accounts, requested-together.
**Subtasks:** P5-01 … P5-12.
**Dependencies:** P3 (functions + RLS), P4-01/02 (shell, frames), P1-06 designs.
**Expected outcome:** a visitor can find an instrument in seconds and complete either lane without an account.
**Completion criteria:** Playwright E2E for guest quote, eligible COD, ineligible-COD → quote fallback; idempotent double-submit; emails delivered in staging; M3 reached.

## P6 — Admin Panel
**Objective:** staff can run the business without touching the database.
**Deliverables:** shell + permissions · data-table & form kits · Products, Categories/Facets, Media · Orders (COD panel) · Quotes (pipeline, editor, thread) · Certificates · Settings · Team & roles · Dashboard · (NOW) Inventory, Customers, Content, Audit UI, PDFs, quote→order.
**Subtasks:** P6-01 … P6-17.
**Dependencies:** P3-06/07, P1-07, P2-02.
**Expected outcome:** one full order lifecycle and one full quote lifecycle executed entirely in the admin.
**Completion criteria:** role matrix verified by E2E (e.g., `sales` cannot change settings); every list has filters, empty state, bulk actions where specified; keyboard-only navigation of tables/forms works; M4 reached.

## P7 — Data Migration
**Objective:** load the real catalog and content with redirects.
**Deliverables:** importer (CLI + admin) · image pipeline · dry-run reports · production-ready import · migrated copy/articles · redirect map in the Worker.
**Subtasks:** P7-01 … P7-06.
**Dependencies:** P0-03/05/06, P3, P6-03/05.
**Expected outcome:** ~758 products with images, categories and facets live on staging, matching the taxonomy sheet.
**Completion criteria:** dry-run shows 0 blocking errors; 30-SKU manual spot check passes; ≥ 98% products have a primary image (rest flagged); redirect test list passes.

## P8 — Motion & Interaction Polish
**Objective:** add the signature interactions on stable layouts, within performance budgets.
**Deliverables:** pinned craft story · Range index with plate preview · cert-tag interactions · solutions tabs · map arcs · route transitions · reduced-motion and touch alternatives · performance profile.
**Subtasks:** P8-01 … P8-08.
**Dependencies:** P4, P5 layouts stable.
**Expected outcome:** each major section has a purposeful entry/scroll/hover/transition and none harms usability or CLS/INP.
**Completion criteria:** all sections pass the per-section motion template; no long tasks > 50 ms in scroll profiles; reduced-motion produces fully readable static pages; 4× CPU-throttle test acceptable.

## P9 — QA & Accessibility
**Objective:** release-candidate quality.
**Deliverables:** test plans · E2E suites · axe CI + manual keyboard audit · NVDA/VoiceOver pass · browser/device matrix · security/RLS review · client UAT.
**Subtasks:** P9-01 … P9-07.
**Dependencies:** P4–P8.
**Expected outcome:** known issues are triaged; no Sev-1/Sev-2 open.
**Completion criteria:** WCAG 2.2 AA checklist signed per template; E2E green on Chromium/WebKit/Firefox; UAT sign-off; M6 reached.

## P10 — Performance & SEO
**Objective:** hit the budgets and make the site discoverable.
**Deliverables:** image/LCP tuning · bundle splitting · cache strategy · meta/OG/JSON-LD on all templates · sitemap/robots/canonicals · Lighthouse CI budgets · DB index/plan review.
**Subtasks:** P10-01 … P10-07.
**Dependencies:** P7 (real data), P8.
**Expected outcome:** Core Web Vitals pass on mobile for Home, Listing, PDP, Quote.
**Completion criteria:** LCP < 2.5 s, INP < 200 ms, CLS < 0.1 on representative pages; structured-data validator clean; sitemap lists all active URLs; Lighthouse CI enforced.

## P11 — Deployment & Launch
**Objective:** safe go-live on Cloudflare + production Supabase.
**Deliverables:** production environments · DNS/email auth · WAF/rate limits/Turnstile/Access · observability · backup + restore drill · staging dress rehearsal · cutover/rollback plan · launch + hypercare.
**Subtasks:** P11-01 … P11-08.
**Dependencies:** P9, P10.
**Expected outcome:** zero-surprise cutover with redirects live and a rehearsed rollback.
**Completion criteria:** production checklist (Implementation Plan §16) fully ticked; first real quote and COD test order succeed in production; 404/5xx monitors quiet for 72 h.

## P12 — Post-launch Improvements (ongoing)
**Objective:** learn from real behavior and extend.
**Deliverables:** KPI/Search Console review cadence · backlog triage · expansion work.
**Candidate work (`FUT`):** online payments · courier API (booking/tracking) · WhatsApp Business API · distributor portal with tiered pricing · multi-language/currency · dynamic OG images · 3D/AR viewer · more guides.
**Completion criteria:** monthly review held; backlog ranked by KPI impact; dependency/security updates quarterly.

---

## Cross-phase risk watchlist
| Risk | Phase it bites | Trigger to escalate |
|---|---|---|
| R1/R2 TanStack Start on Workers | P2 | Spike fails SSR/cookies/bundle limits → switch to fallback before P3 |
| R4 Photography quality | P1, P7, P8 | Plates look weak after normalization → schedule shoot for top 30 SKUs |
| R5 Data quality | P7 | > 5% blocking import errors |
| R6 Regulatory wording | P4, P9 | Any claim without a backing document |
| R8 Motion vs performance | P8 | Any section over budget → simplify, don't optimize endlessly |
| Client availability | P0, P9 | Approvals late > 3 days → re-baseline |
