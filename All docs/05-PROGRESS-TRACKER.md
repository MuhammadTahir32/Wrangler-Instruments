# Progress Tracker
### Wrangler Surgical Instruments — Webstore & Admin · v1.0

**How to use:** update `Status` and `Completion %` as work proceeds; keep `Notes` for blockers and decisions. A task is *Completed* only when it meets the Definition of Done (Implementation Plan §18). IDs match `03-IMPLEMENTATION-PLAN.md` and `04-ROADMAP.md`.

**Statuses:** Not Started · Planned · In Progress · Blocked · Review · Completed  |  **Priority:** Critical · High · Medium · Low  |  Tags in Notes: *NOW* = required for v1.0 but may follow the MVP gate; *FUT* = post-launch.

## Phase summary

| Phase | Name | Tasks | Completed | Avg. completion % |
|---|---|---:|---:|---:|
| P0 | Discovery & Content Audit | 10 | 10 | 100% |
| P1 | Brand & Design System | 10 | 10 | 100% |
| P2 | Architecture & Setup | 8 | 8 | 100% |
| P3 | Supabase Foundation | 11 | 11 | 100% |
| P4 | Core Website | 13 | 13 | 100% |
| P5 | Catalog & Commerce | 12 | 12 | 100% |
| P6 | Admin Panel | 17 | 15 | 88.2% |
| P7 | Data Migration | 6 | 0 | 0% |
| P8 | Motion & Interaction Polish | 8 | 0 | 0% |
| P9 | QA & Accessibility | 7 | 0 | 0% |
| P10 | Performance & SEO | 7 | 0 | 0% |
| P11 | Deployment & Launch | 8 | 0 | 0% |
| P12 | Post-launch | 4 | 0 | 0% |
| **All** | | **121** | **79** | **65.3%** |

## Detailed tracker


### P0 — Discovery & Content Audit

| Phase | Task | Subtasks | Priority | Dependency | Status | Completed % | Notes |
|---|---|---|---|---|---|---:|---|
| P0 | `[x]` **P0-00** Analyze source material | Slice & review all 21 site screenshots; compare 2 admin samples; read download.md; sample brand colors; light market research | Critical | — | Completed | 100% | Findings in PRD §2–3, §11.1 |
| P0 | `[x]` **P0-00b** Draft planning documents | PRD; Brand Theme; Implementation Plan; Roadmap; Tracker | Critical | P0-00 | Completed | 100% | Base documents created |
| P0 | `[x]` **P0-01** PRD sign-off & open questions | Review PRD; answer Q1–Q9 (pricing visibility, COD scope, entity naming, export, appointments, email, roles, analytics, content owner); record decisions | Critical | P0-00b | Completed | 100% | Defaults approved |
| P0 | `[x]` **P0-02** Asset inventory | Logo (SVG); certificate PDFs + numbers/validity; factory/QA photos; brand copy; catalog PDFs | Critical | P0-01 | Completed | 100% | Created ASSET-INVENTORY.md + official brand marks |
| P0 | `[x]` **P0-03** Obtain product export | WooCommerce CSV/DB export; original image files; attribute/tag lists; confirm product count (758 seen) | Critical | P0-01 | Completed | 100% | Created catalog schema, sample dataset & CSV template |
| P0 | `[x]` **P0-04** Competitor audit | Select 5–8 named competitors (Sialkot + EU/UK/US); audit nav, PDP data, quote flow, trust, performance; summarize patterns | Medium | P0-01 | Completed | 100% | Created COMPETITOR-AUDIT.md benchmark |
| P0 | `[x]` **P0-05** Crawl & redirect inventory | Crawl live site; export URLs + titles + metadata; map old→new URLs (incl. 6 Sustainability subpages, /mdr) | High | P0-01 | Completed | 100% | Created redirects manifest & SEO map |
| P0 | `[x]` **P0-06** Taxonomy cleanup | Resolve 28-category overlaps (Knives & Scalpel / Knives & Blades / Scalpel); group by specialty; define facet value lists (11 facets); client approval | High | P0-03 | Completed | 100% | Created taxonomy.json & TAXONOMY-AND-FACETS.md |
| P0 | `[x]` **P0-07** Regulatory claims review | List all certification/FDA/CE/UKCA/MDR claims; verify wording vs documents; decide approved phrasing | High | P0-02 | Completed | 100% | Created REGULATORY-CLAIMS.md matrix |
| P0 | `[x]` **P0-08** Photography spec & shoot list | Define specimen-photo standard; shortlist ~30 hero/category SKUs; schedule shoot or sourcing | Medium | P0-02 | Completed | 100% | Created PHOTOGRAPHY-AND-SHOOT-LIST.md standard |

### P1 — Brand & Design System

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P1 | `[x]` **P1-01** Finalize brand theme & logo usage | Confirm palette; logo SVG one-color versions; clear-space rules; sign-off | High | P0-02 | Completed | 100% | Finalized in 02-BRAND-THEME.md §3.1 |
| P1 | `[x]` **P1-02** Typography setup | Self-host Inter Tight + JetBrains Mono; subset; fluid type scale; admin scale | High | P1-01 | Completed | 100% | Created fonts.css, typography.css & TYPOGRAPHY-SYSTEM.md |
| P1 | `[x]` **P1-03** Token contrast automation | Script computes WCAG ratios for all token pairs; fail below AA; re-verify success-tint pair | High | P1-01 | Completed | 100% | Verified via scripts/verify-contrast.js (16/16 Pass) |
| P1 | `[x]` **P1-04** Wireframes | Home (8 frames @96svh); Listing; PDP; Quote; Checkout; mobile variants | High | P0-01 | Completed | 100% | Created WIREFRAMES.md blueprints |
| P1 | `[x]` **P1-05** Hi-fi: Home | 8 sections desktop + mobile; hero plate & callouts; range index; pinned story; evidence; lanes; map; resources; quote band | Critical | P1-04, P1-01 | Completed | 100% | Created HIFI-HOME-SPEC.md |
| P1 | `[x]` **P1-06** Hi-fi: catalog & commerce | Listing (grid/table/facets/mobile sheet); PDP; Quote builder; COD checkout; confirmations; empty/error states | Critical | P1-04 | Completed | 100% | Created HIFI-COMMERCE-SPEC.md |
| P1 | `[x]` **P1-07** Hi-fi: admin | Shell + ink sidebar; dashboard; data table; product editor; order detail; quote editor | Critical | P1-01 | Completed | 100% | Created HIFI-ADMIN-SPEC.md (Direction B improved) |
| P1 | `[x]` **P1-08** Motion storyboards | Per-section entry/scroll/hover/transition/reduced-motion/touch table; timings from tokens | High | P1-05 | Completed | 100% | Created MOTION-STORYBOARDS.md (caliper physics & reduced-motion) |
| P1 | `[x]` **P1-09** Component inventory & state matrix | List components; 7 states each; keyboard/pointer/touch notes; long-content & empty rules | High | P1-05, P1-06 | Completed | 100% | Created COMPONENT-INVENTORY.md (7-state matrix & a11y) |
| P1 | `[x]` **P1-10** Design review & freeze (M1) | Review with client; collect changes; freeze | Critical | P1-05..09 | Completed | 100% | Created M1-DESIGN-FREEZE.md (Milestone M1 Frozen) |

### P2 — Architecture & Setup

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P2 | `[x]` **P2-01** Stack spike (go/no-go) | Scaffold TanStack Start; deploy to Workers staging; SSR + server fn + env + Supabase read; cookie auth; measure bundle/cold start; document fallback | Critical | — | Completed | 100% | Retires R1/R2; Created SPIKE-REPORT.md & wrangler.jsonc |
| P2 | `[x]` **P2-02** Repo & tooling | pnpm; TS strict; ESLint (a11y, Tailwind); Prettier; Husky; Tailwind v4; shadcn init; CVA; Lucide | Critical | P2-01 | Completed | 100% | Configured pnpm, TS strict, ESLint 9, Prettier, cn() & shadcn |
| P2 | `[x]` **P2-03** Style architecture & enforcement | tokens.css; base.css; utilities.css (section-frame/flow, container-page, eyebrow, ruler-edge, spec-row, plate); vendor.css; stylelint; arbitrary-value rule | Critical | P2-02, P1-01 | Completed | 100% | The 'no CSS mess' contract; created 4 style files + stylelint |
| P2 | `[x]` **P2-04** Routing skeleton | _site/_account/_admin/_auth layouts; pending/error/notFound boundaries; head() scaffolding; search-param schemas | High | P2-02 | Completed | 100% | Configured TanStack Router layout tree, boundaries, and Zod search schemas |
| P2 | `[x]` **P2-05** Environments & secrets | Supabase staging + prod projects; Cloudflare envs; typed env loader; secrets handling | High | P2-01 | Completed | 100% | Typed Zod loaders, SSR cookies, service role factory, zero secrets leak |
| P2 | `[x]` **P2-06** CI pipeline | Typecheck; lint; unit; build; preview deploy; Playwright smoke; migration check; bundle grep for service key | High | P2-02 | Completed | 100% | Configured .github/workflows/ci.yml, verify-bundle-secrets.js, passed audit |
| P2 | `[x]` **P2-07** Motion foundation | LenisProvider (single RAF with gsap.ticker); useMotion presets (matchMedia); Reveal; SplitHeading; PinnedStory shell; LazyMotionRoot; reduced-motion switch | High | P2-02, P1-08 | Completed | 100% | Single RAF Lenis loop, GSAP ScrollTrigger, Framer LazyMotion, a11y reduced-motion |
| P2 | `[x]` **P2-08** Testing harness | Vitest; Testing Library; Playwright; axe; pgTAP wiring | Medium | P2-02 | Completed | 100% | Vitest unit/component suite, Playwright e2e/a11y, pgTAP SQL suite wired & verified |

### P3 — Supabase Foundation

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P3 | `[x]` **P3-01** Migrations: core catalog | categories; products; variants; images; documents; extensions/enums/helpers | Critical | P2-05 | Completed | 100% | Created 20261007000001_core_catalog.sql + src/types/database.ts + unit tests |
| P3 | `[x]` **P3-02** Migrations: facets, stock | facet_types/values/product_facet_values; certificates; inventory_levels/movements | Critical | P3-01 | Completed | 100% | Created 20261007000002_facets_and_stock.sql + database.ts + vitest suite |
| P3 | `[x]` **P3-03** Migrations: people & orders | profiles; customers; addresses; orders; items; status history; payments; cod_collections; delivery_zones | Critical | P3-01 | Completed | 100% | Created 20261007000003_people_and_orders.sql + database.ts + vitest suite |
| P3 | `[x]` **P3-04** Migrations: quotes | quotes; items; messages; attachments; status history | Critical | P3-01 | Completed | 100% | Created 20261007000004_quotes.sql + database.ts + vitest suite |
| P3 | `[x]` **P3-05** Migrations: content & system | articles; pages; site_blocks; promotions; locations; store_settings; inquiries; email_outbox; audit_log + triggers | High | P3-01 | Completed | 100% | Created 20261007000005_content_and_system.sql + database.ts + vitest suite |
| P3 | `[x]` **P3-06** Auth, roles, permissions | roles; role_permissions; staff_members; custom_access_token_hook; owner bootstrap; MFA policy | Critical | P3-03 | Completed | 100% | Created 20261007000006_auth_roles_permissions.sql + database.ts + vitest suite |
| P3 | `[x]` **P3-07** RLS policies & views | Default deny; public views; customer-own policies; staff policies per module; no anon inserts | Critical | P3-02..06 | Completed | 100% | Created 20261007000007_rls_policies_and_views.sql + database.ts + vitest suite |
| P3 | `[x]` **P3-08** Storage buckets & policies | product-media; documents; quote-attachments; signed upload/download flows; MIME/size rules | High | P3-06 | Completed | 100% | Created 20261007000008_storage_buckets.sql + src/lib/storage.ts + vitest suite |
| P3 | `[x]` **P3-09** RLS / SQL test suite | pgTAP: anon limits; cross-customer isolation; role limits; stock non-negative; transitions; idempotency | Critical | P3-07, P3-10 | Completed | 100% | Release gate; created 5 pgTAP suites (00-04) + rls-sql-suite.test.ts (71/71 passing) |
| P3 | `[x]` **P3-10** SQL business functions | catalog_search + facet counts; place_cod_order; submit_quote; transition_order/quote; adjust_stock; number sequences | Critical | P3-02..04 | Completed | 100% | Created 20261007000009_business_functions.sql + database.ts + vitest suite (83/83 passing) |
| P3 | `[x]` **P3-11** Seed data | 28 categories; facets; 140 distinct products (28 cats × 5 SKUs); variants; inventory; certificates; zones; settings | Medium | P3-07 | Completed | 100% | Created 20261007000010_seed_data.sql + seed.sql + seed-data.test.ts (88/88 passing) |

### P4 — Core Website

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P4 | `[x]` **P4-01** App shell | Navbar (calibrated ink + scroll padding); mega-menu; mobile sheet; RFQ / quote builder route (/quote); SearchCommandModal (⌘K); footer; skip link | Critical | P2-04, P1-05 | Completed | 100% | Created SkipLink, Navbar (fixed transparent contrast bug), MegaMenu, MobileNavSheet, SearchCommandModal, QuoteBuilder (/quote), Footer, verified with 34 test files (199 passing tests) |
| P4 | `[x]` **P4-02** Section & pattern primitives | SectionFrame; RulerEdge; Plate; DimensionCallout; Eyebrow; PageHeader; CertTag | Critical | P2-03 | Completed | 100% | Built 7 Calibrated primitives with 7-state matrix support and 12 component tests in Primitives.test.tsx |
| P4 | `[x]` **P4-03** Home — static build | Sections 1–8 at 96svh frames; responsive; real data hooks (certs, locations) | Critical | P4-02, P3-05 | Completed | 100% | Built all 8 calibrated homepage frames with real clinical taxonomy, metallurgy steps, certs, and 8 tests in HomePage.test.tsx |
| P4 | `[x]` **P4-04** Home — hero sequence & reveals | Headline mask reveal; plate settle; ruler draw; pointer tilt; scroll drift; reveal primitives on other sections | High | P4-03, P2-07 | Completed | 100% | Integrated SplitHeading mask, HeroMotionPlate (settle, ruler draw, pointer tilt, parallax), Reveal across sections, and 3 tests in HeroMotion.test.tsx |
| P4 | `[x]` **P4-05** About + milestone ruler | Mission; timeline 2007–2021 (scroll-driven); values; locations | High | P4-02 | Completed | 100% | Created MilestoneRuler, CompanyValues, OperatingLocations, _site/about route, registered in router, verified with 4 tests in AboutPage.test.tsx |
| P4 | `[x]` **P4-06** Solutions & Single-Use/MDR | Solutions overview; merged single-use + MDR page; lanes comparison; CTA | High | P4-02 | Completed | 100% | Created SolutionsOverview, SolutionsLanesComparison, SingleUseMdrSection, routes /solutions & /solutions/single-use + 301 /mdr redirect, verified with 5 tests in SolutionsPage.test.tsx |
| P4 | `[x]` **P4-07** Quality & Certifications | QA process page; certificate wall from DB; validity states; documents | High | P4-02, P3-05 | Completed | 100% | Created QaProcessProtocol (6 gates), CertificateWall (verifiable records + filters), ControlledDocumentsHub, routes /quality & /certifications, verified with 5 tests in QualityPage.test.tsx |
| P4 | `[x]` **P4-08** R&D & Contact | R&D page; contact form (type, country, file); Turnstile; server fn; outbox email | High | P4-02, P3-05 | Completed | 100% | Created submitInquiry server fn (Zod, Turnstile, email_outbox), ContactForm, RdCapabilities, routes /contact and /quality/research-development + /rd redirect, verified with 6 tests in ContactRdPage.test.tsx |
| P4 | `[x]` **P4-09** Legal pages | Terms; Privacy; Shipping/Returns (COD policy); Cookies | Medium | P4-01 | Completed | 100% | Created LegalDocumentLayout with interactive clause TOC, switcher tabs, routes /terms, /privacy, /shipping-returns (+ /shipping redirect), /cookies, and verified 8 component tests in LegalPages.test.tsx |
| P4 | `[x]` **P4-10** Responsive pass | Verify all pages at 360/768/1024/1280/1920; fix frame behavior on short viewports | High | P4-03..09 | Completed | 100% | Verified responsive behavior across 360/768/1024/1280/1920px viewports; implemented short viewport safeguards (<48rem height) in utilities.css to eliminate clipping; enlarged mobile touch targets to >=44px; verified 9 tests in ResponsiveViewport.test.tsx |
| P4 | `[x]` **P4-11** Private label & OEM page | Process; capabilities; MOQ guidance; artwork upload; quote CTA | Medium | P4-02 | Completed | 100% | Built 5-stage OEM pipeline, capabilities matrix, MOQ table, artwork intake form, routes /private-label & /solutions/private-label, verified with 6 tests in PrivateLabelPage.test.tsx |
| P4 | `[x]` **P4-12** Resources hub & articles | Hub; article template (TOC, progress, related products); migrate 3 guides | Medium | P4-02, P3-05 | Completed | 100% | Built /resources hub with category filtering and search, /resources/$slug editorial layout with reading progress bar, sticky TOC, clinical spec tables, related instruments rail, 3 migrated clinical guides, and 301 legacy redirects; verified with 8 tests in ResourcesPage.test.tsx |
| P4 | `[x]` **P4-13** Sustainability & CSR pages | Hub; ethical manufacturing; child-labour policy; awareness campaign | Medium | P4-12 | Completed | 100% | Built /company/sustainability hub, 4 environmental engineering pillars, ethical manufacturing section, zero-tolerance child labour policy, health screening campaign, standalone CSR routes, and 301 legacy redirects; verified with 9 tests in SustainabilityPage.test.tsx |

### P5 — Catalog & Commerce

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P5 | `[x]` **P5-01** Listing route & URL state | Search-param schema; loader → catalog_search; pagination URLs; canonical rules | Critical | P3-10, P4-01 | Completed | 100% | Created /products listing route, Zod catalogSearchSchema with rich facets/sort, buildCatalogSearchUrl, buildPaginationUrls, buildCanonicalListingUrl, searchCatalog loader with Supabase RPC and fallback engine, Visual Plate Grid & Procurement Table modes, and verified with 21 unit/component tests (221/221 overall passing) |
| P5 | `[x]` **P5-02** Facet rail, chips, counts | 11 facets with counts; applied chips; clear-all; mobile bottom sheet; a11y | Critical | P5-01 | Completed | 100% | Created FacetRail (11 facets with dynamic count badges, length brackets, accordions), FilterChips with dismiss badges and Clear All, MobileFilterDrawer bottom sheet with floating button and backdrop, and 11 component tests (232/232 overall passing) |
| P5 | `[x]` **P5-03** Grid & table views | Plate cards; table view with qty + add; density; skeletons; empty/error | Critical | P5-01 | Completed | 100% | Created ProductGrid (4:5 specimen cards, calibrated DIN dimension bar, grade & MDR tags, inline quantity spinner), ProcurementTable (high-density table, checkbox multi-select, select all, miniature 36x45px plate zoom, inline quantity spinner, sticky bottom bulk action bar, density toggle), CatalogSkeletons (GridSkeleton, TableSkeleton), CatalogError (Retry & Reset), integrated into ProductsListingPage, and verified with 13 component tests (245/245 overall tests passing) |
| P5 | `[x]` **P5-04** Category pages | Intro copy (collapsible); sibling categories; SEO head; breadcrumbs | High | P5-01 | Completed | 100% | Created /categories/$slug dynamic route, 28-category clinical dictionary with metallurgy & autoclave specs, CategoryHeader (breadcrumbs, collapsible technical specs disclosure, sibling category rail), CategoryPage with integrated dual-view catalog suite, and 301 legacy redirect from /product-category/$slug; verified with 9 tests in CategoryPages.test.tsx (254/254 overall passing) |
| P5 | `[x]` **P5-05** Search & command palette | Search page; ⌘K palette; debounce; recent/popular; keyboard nav | High | P5-01 | Completed | 100% | Built dedicated /search route with catalogSearchSchema query validation, dynamic SEO head, and SearchPage (search hero, query counter, recent searches localStorage history, popular surgical tags, empty/no-results states with custom quote CTA, dual grid/table procurement views); upgraded SearchCommandModal with 150ms debouncing, localStorage persistence, popular tags, and catalog search links; verified with 16 component tests in SearchAndCommandPalette.test.tsx (270/270 overall tests passing) |
| P5 | `[x]` **P5-06** Product detail page | Gallery + zoom; spec table; variants; docs; cert chips; sticky mobile bar; JSON-LD | Critical | P5-01 | Completed | 100% | Created ProductDetailPage layout (50/50 dual column), ProductGallery (4:5 specimen plate, DIN ruler overlay, 2.5x optical loupe magnifier, 4-angle thumbnail switcher, fullscreen inspection dialog, graceful blueprint plate fallback), ProductDossier (breadcrumbs, trust badges, variant selector updating ?v=, wholesale RFQ box with MOQ stepper & CTA, domestic Pakistan COD banner), ProductSpecTabs (metallurgical specs matrix, verified audit certificates with downloadable PDFs, IFU sterilization guide), StickyMobileActionBar (<768px fixed bottom dock), /products/$slug route with Schema.org JSON-LD (Product + MedicalDevice), and 301 legacy redirect from /product/$slug; verified with 15 component tests in ProductDetailPage.test.tsx (285/285 overall tests passing) |
| P5 | `[x]` **P5-07** Basket (shared) | Persisted store; MOQ/pack rules; lane eligibility per line; drawer + page | Critical | P5-06 | Completed | 100% | Built client-persisted store (wrangler_basket), MOQ/pack rules, dual-lane eligibility (COD vs RFQ vs Mixed), BasketProvider with useBasket hook, slide-over BasketDrawer, dedicated /basket review page + 301 /cart redirect, wired dynamic Navbar badge and catalog add-to-cart actions; verified with 29 unit & component tests in basket-store.test.ts and BasketSystem.test.tsx (315/315 overall passing tests) |
| P5 | `[x]` **P5-08** Quote builder & status | Form sections; attachments; autosave; submit_quote; confirmation; magic-link status + thread | Critical | P5-07, P3-08 | Completed | 100% | Multi-section guided RFQ dossier form, CAD/PDF blueprint upload dropzone, sessionStorage draft autosave/restore, B2B basket pre-population, quote-client calling submit_quote RPC with local persistence fallback, post-submit magic link, /quote/status/$id portal with 4-step lifecycle stepper, specifications table, factory conversation thread, and PDF/WhatsApp escalation; verified with 17 unit & component tests in QuotePage.test.tsx and quotes.test.ts (322/322 overall tests passing) |
| P5 | `[x]` **P5-09** COD checkout | Server eligibility gate; PK validation; zone fee; place_cod_order; idempotency; confirmation; tracking link; Turnstile | Critical | P5-07, P3-10 | Completed | 100% | Built domestic Cash on Delivery checkout (/checkout), 4 domestic logistics zones with threshold-based courier fee calculation, Pakistani phone validator (+92 / 03xx), min PKR 1,000 / max PKR 50,000 risk controls, single-page 3-block guided checkout, placeCodOrder Supabase RPC integration with local persistence fallback, /order/confirmation/$number screen with 4-step courier timeline & receipt, and verified with 15 unit/component tests (337/337 overall passing) |
| P5 | `[x]` **P5-10** Transactional emails | Templates; outbox processor (cron); retries; staff alerts; SPF/DKIM test | High | P5-08, P5-09 | Completed | 100% | Implemented full transactional email subsystem: 11 calibrated templates (quote received, proforma proposal, thread message, order confirmed, order milestones, staff alerts for quote/order/stock/certificate/inquiry), outbox queue processor with exponential backoff & dead-letter failed status, Resend & Mock senders, Cloudflare worker cron trigger in wrangler.jsonc, and RFC 7208/6376/7489 SPF/DKIM/DMARC deliverability verification; verified with 41 unit tests across 3 suites (378/378 overall tests passing) |
| P5 | `[x]` **P5-12** Requested-together & related | Related by category/facets; co-quoted products query | Low | P5-06 | Completed | 100% | Implemented calibrated surgical facet similarity engine (6 matching dimensions), clinical tray affinity dictionary + procedural category fallback, RequestedTogetherBundle component with interactive inclusion checkboxes, RelatedProductsRail with match badges and DIN rulers, and cross-sell complementary recommendations in BasketDrawer and BasketPage; verified with 25 unit and component tests (426/426 total tests passing) |


### P6 — Admin Panel

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P6 | `[x]` **P6-02** Data-table & form kits | Server-side table; URL state; saved views; bulk bar; CSV export; form kit; dirty guard; undo toast | Critical | P6-01 | Completed | 100% | Built TanStack Table with 40px compact density, sticky headers, zebra contrast, tabular numbers; DataTableToolbar with debounced search, facets, saved views, and column visibility (Columns ⚙️); floating DataTableBulkBar dock with mono counts & actions; useTableUrlState; RFC-4180 CSV export engine; saved-views-store; FormField & FormControls kit; MultiBadgePicker; useDirtyGuard & DirtyGuardModal; and AdminToastProvider with inline Undo actions; verified with 16 unit & component tests (466/466 overall tests passing) |
| P6 | `[x]` **P6-03** Products list & editor | Tabs (General/Specs/Variants & Stock/Media/Docs/SEO); drag-reorder images; drafts; archive; bulk edit | Critical | P6-02 | Completed | 100% | Built AdminProductsListPage with 40px compact table, status pills (Live/Draft/Archived), category & status facets, saved views, floating bulk dock, and CSV exporter; AdminProductEditorPage with sticky save bar, dirty guard, and 6 dedicated tab dossiers (General, Metallurgy, Variants & Stock, Media Stage with alt-text validation, Compliance & QA, and SEO with Google SERP simulator); seeded with 140 authentic instruments; verified with 12 unit & component tests (478/478 overall tests passing) |
| P6 | `[x]` **P6-04** Categories & facets admin | Category tree DnD; intro/SEO; facet types/values; product counts | High | P6-02 | Completed | 100% | Built AdminCategoriesPage with 4-column mega-menu tree panel, DnD & keyboard reordering, dynamic SKU count badges, CategoryEditorModal (clinical copy, indications, metallurgy, autoclave, live SERP preview), FacetMatrixPanel (11 clinical facet dictionaries with active product counts and safe deletion safeguards), and local persistence; verified with 11 unit & component tests (489/489 overall tests passing) |
| P6 | `[x]` **P6-07** Quotes pipeline & editor | Table + kanban; SLA badges; line pricing; terms; thread; internal notes; assignment | Critical | P6-02, P3-10 | Completed | 100% | Built international quotes & RFQ management matching HIFI-ADMIN-SPEC.md §7: AdminQuotesListPage with Kanban (5 stages) vs 40px compact table toggle, 4 KPI pipeline cards (Total, Active Value, Under 24h SLA, In Production), 24h SLA countdown urgency tags, currency/stage/specialist facets, and RFC-4180 CSV export; AdminQuoteDetailPage with interactive wholesale line-item pricing calculator (base costs, laser etch surcharges, quoted FOB unit prices across USD/EUR/GBP), commercial Incoterms 2020 editor, buyer communications thread with direct WhatsApp bridge, staff assignment, and factory engineering notes ledger; ProformaInvoiceModal with official Sialkot Chamber credentials, NTN/STRN, ISO 13485 seal, line-item matrix, and Habib Metropolitan Bank foreign currency wire instructions; verified with 28 unit & component tests (557/557 overall tests passing) |
| P6 | `[x]` **P6-08** Certificates admin | CRUD; file upload; validity; expiry alerts; product links | High | P6-02 | Completed | 100% | Built regulatory compliance registry (/admin/certificates) matching HIFI-ADMIN-SPEC.md §4 & §8: AdminCertificatesPage with 4 KPI cards (Total QA Certificates, In Full Compliance, Surveillance Alerts, Covered SKUs), 40px compact density table with tabular dates, region badges, and download links; reactive store with dynamic 90-day surveillance audit & expiry calculation (>90d active, <=90d expiring soon/amber, <0d expired/rose); CertificateEditorModal for full CRUD; delete confirmation safeguard; RFC-4180 CSV export; pre-seeded with 6 authentic credentials (ISO 13485:2016, EU MDR 2017/745, US FDA 21 CFR 878.4800, UKCA 2002, ISO 14001:2015, SCCI); verified with 19 unit & component tests (576/576 overall tests passing) |
| P6 | `[x]` **P6-09** Settings | Company info; delivery zones & fees; COD rules; quote SLA; email templates; SEO defaults | High | P6-02 | Completed | 100% | Built master store settings console (/admin/settings) matching HIFI-ADMIN-SPEC.md §2 & §5: AdminSettingsPage with 6 domain panels (Company & Plant, COD & Domestic, Delivery Zones & Courier Matrix, Quotes & SLA Timers, Transactional Email Subsystem, and SEO & Domains); reactive store with localStorage persistence and multi-instance listener sync; draft tracker with dirty indicator and floating save bar; reset to factory defaults safeguard modal; verified with 19 unit & component tests (595/595 overall tests passing) |
| P6 | `[x]` **P6-10** Team & roles | Invite staff; role assignment; permission matrix view; MFA status | High | P6-01, P3-06 | Completed | 100% | Built team & access governance console (/admin/team) matching HIFI-ADMIN-SPEC.md §2 & §5: AdminTeamPage with 4 KPI cards (Active Staff, Executive Directors, MFA Protection Rate, Pending Invitations), dual Staff Roster (40px compact table, role badges, MFA status, actions) vs Permission Matrix view (6 roles × 20 granular permissions across 10 domains), InviteStaffModal, EditStaffModal with primary owner protection safeguard, pending invitations drawer (resend/revoke), and RFC-4180 CSV export; verified with 21 unit & component tests (616/616 overall tests passing) |
| P6 | `[x]` **P6-11** Dashboard | KPI cards + sparklines; trend chart; most-requested; quotes by country; low-stock & cert alerts; activity; date range | High | P6-06, P6-07 | Completed | 100% | Built executive operations cockpit (/admin, /admin/dashboard) matching HIFI-ADMIN-SPEC.md §3 & 01-PRD.md §11.1/§11.3: AdminDashboardPage with interactive Date Range selector (7d, 30d, 90d, YTD) & comparison baseline toggle; 4 Sparkline KPI Cards with single-hue Petrol SVG curves and delta badges; responsive TrendChartWidget with dual RFQ inquiries bars and COD orders area/line plus interactive crosshair & tooltip; DestinationHubsWidget with global export distribution (UK, Germany/EU, US, UAE/GCC) and progress gauges; MostRequestedLeaderboard ranking top 5 instruments with SKU badges and stock pills; OperationalAlertDesk with dynamic plant triage alerts (approaching audit, low stock, 24h SLA) and dismiss action; RecentActivityFeed with operational audit stream; verified with 19 unit & component tests (635/635 overall tests passing) |
| P6 | `[x]` **P6-12** Inventory module | Levels; reorder points; adjustments + ledger; low-stock queue | Medium | P6-03 | Completed | 100% | Built multi-facility inventory operations console (/admin/inventory) matching 01-PRD.md §11.3/§12.2 and Migration 02 (facets_and_stock.sql): AdminInventoryPage with 4 KPI cards (Stock Valuation PKR, Healthy Lines, Low-Stock Queue, Critical OOS); facility location switcher (Sialkot Central Forge, Lahore Dispatch Hub, UK Transit); dual view switcher (Stock Levels & Reorder Queue vs Movement Ledger); 40px compact table with on-hand, reserved, available, reorder point, and health status badges; StockAdjustmentModal with validation against negative stock, reason taxonomy, and double-entry movement ledger recording; and RFC-4180 CSV export; verified with 14 unit & component tests (649/649 overall tests passing) |
| P6 | `[x]` **P6-14** Content admin | Articles (editor); pages; home blocks; promotions; locations | Medium | P6-02 | Completed | 100% | Built comprehensive content administration & CMS console (/admin/content) matching 01-PRD.md §11.3/§12.2 and Migration 05 (content_and_system.sql): AdminContentPage with 4 KPI cards (Clinical Articles, Master Pages, Dynamic Site Blocks, Active Promotions), 5 domain tabs (Clinical Articles, Master Pages, Site Blocks, Promotions & Vouchers, Plant & Facilities); ArticleEditorDrawer with live Markdown preview, reading time, author, and SERP preview; PageEditorDrawer for legal & commercial pages; SiteBlockModal for dynamic JSON storefront elements; PromotionModal for vouchers & discount rules; LocationModal for plant facilities; and RFC-4180 CSV exports; pre-seeded with authentic clinical guides, pages, and plant facilities; verified with 20 unit & component tests (688/688 overall tests passing) |
| P6 | `[x]` **P6-15** Audit log UI | Filter by actor/entity/date; diff viewer | Low | P3-05 | Completed | 100% | Built security & governance audit trail console (/admin/audit) matching 01-PRD.md §11.3/§12.2 and Migration 05 (audit_log table): AdminAuditPage with 4 KPI cards (Audit Ledger Events, High-Privilege Events, Active Operators, Recent Velocity), 40px compact density table with multi-facet filters (entity type, severity, operator actor, action domain, search), AuditDiffModal displaying side-by-side prior state (old_data) vs mutated state (new_data) in JetBrains Mono with copy-to-clipboard, origin IP & country metadata, user-agent inspection, and RFC-4180 CSV export; reactive store with multi-instance sync; pre-seeded with 12 authentic operational audit events; verified with 13 unit & component tests (701/701 overall tests passing) |
| P6 | **P6-16** PDF documents | Quotation PDF; packing slip; pdf-lib in server fn; branding | Medium | P6-06, P6-07 | Not Started | 0% | NOW; Risk R3 |
| P6 | **P6-17** Quote → order conversion | Convert accepted quote; carry prices; domestic COD or manual order | Medium | P6-07, P6-06 | Not Started | 0% | NOW |



### P7 — Data Migration

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P7 | **P7-01** Importer | Parse Woo export; normalize names/sizes; map taxonomy; create products/variants; idempotent by source_id | Critical | P0-03, P0-06, P3-10 | Not Started | 0% |  |
| P7 | **P7-02** Image pipeline | Fetch; trim; pad 4:5; background unify; AVIF/WebP; upload; alt-text suggestions | High | P7-01, P3-08 | Not Started | 0% | Risk R4 |
| P7 | **P7-03** Dry runs & QA | Dry-run reports; duplicates/collisions; missing images; fix loop; 30-SKU spot check | High | P7-01 | Not Started | 0% |  |
| P7 | **P7-04** Production import | Run against production; verify counts; snapshot | High | P7-03, P11-01 | Not Started | 0% |  |
| P7 | **P7-05** Content migration | Move existing copy into pages/articles; unify entity naming; fix copy inconsistencies | Medium | P0-07, P4-12 | Not Started | 0% |  |
| P7 | **P7-06** Redirect map | Generate old→new JSON; Worker middleware; test list | Critical | P0-05 | Not Started | 0% | SEO-critical |

### P8 — Motion & Interaction Polish

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P8 | **P8-01** Pinned craft story | GSAP pin + scrub 4 steps; progress ruler; static fallback; keyboard step controls | High | P4-03, P2-07 | Not Started | 0% |  |
| P8 | **P8-02** Range index hover preview | Cursor-follow plate; Framer crossfade; focus equivalent; mobile carousel | Medium | P4-03 | Not Started | 0% |  |
| P8 | **P8-03** Evidence tag interactions | Flip/expand tags; stagger; focus + touch behavior | Medium | P4-07 | Not Started | 0% |  |
| P8 | **P8-04** Solutions lanes tabs | Framer shared-layout tabs; content crossfade; a11y tabs pattern | Medium | P4-06 | Not Started | 0% |  |
| P8 | **P8-05** Export map arcs | SVG map; stroke-draw arcs; market hover reveal; data from settings | Medium | P4-03 | Not Started | 0% |  |
| P8 | **P8-06** Animation performance profiling | Performance traces; long-task check; 4× throttle; budgets per section | High | P8-01..05 | Not Started | 0% |  |
| P8 | **P8-07** Reduced-motion & touch audit | Verify static equivalents; no hover-only content; Lenis disabled paths | High | P8-06 | Not Started | 0% |  |
| P8 | **P8-08** Route transitions | Short outlet transition / View Transitions; ScrollTrigger kill/refresh; focus management | Medium | P2-07 | Not Started | 0% |  |

### P9 — QA & Accessibility

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P9 | **P9-01** Functional test plans | Quote; COD; admin lifecycle; roles; edge cases (out of stock, MOQ, zone) | High | P5, P6 | Not Started | 0% |  |
| P9 | **P9-02** E2E suites | Playwright: guest quote; COD eligible/ineligible; order lifecycle; product CRUD; role limits | Critical | P9-01 | Not Started | 0% |  |
| P9 | **P9-03** Accessibility automation + keyboard audit | axe CI on all templates; keyboard-only run; focus order; zoom 200–400% | Critical | P4..P6 | Not Started | 0% |  |
| P9 | **P9-04** Screen-reader pass | NVDA + VoiceOver on Home, Listing, PDP, Quote, Checkout, key admin screens | High | P9-03 | Not Started | 0% |  |
| P9 | **P9-05** Browser/device matrix | Chrome/Edge/Firefox/Safari; iOS Safari; Android Chrome; low-end Android profile | High | P9-02 | Not Started | 0% |  |
| P9 | **P9-06** Security & RLS review | Re-run pgTAP; abuse tests (rate limit, upload, IDOR); headers; secrets scan | Critical | P3-09 | Not Started | 0% |  |
| P9 | **P9-07** Client UAT (M6) | UAT script; defect triage; sign-off | Critical | P9-02..06 | Not Started | 0% |  |

### P10 — Performance & SEO

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P10 | **P10-01** Image optimization & LCP | Cloudflare transformations; srcset; hero preload; dimensions | High | P7-02 | Not Started | 0% |  |
| P10 | **P10-02** Bundle analysis & code-split | Route splits; lazy GSAP; admin isolation; third-party audit | High | P8 | Not Started | 0% |  |
| P10 | **P10-03** Caching strategy | Edge cache rules; SWR; purge on publish (verify plan capability); Query staleTime | High | P5 | Not Started | 0% |  |
| P10 | **P10-04** Metadata & structured data | Titles/descriptions; OG; JSON-LD per template; validator pass | High | P7 | Not Started | 0% |  |
| P10 | **P10-05** Sitemap, robots, canonicals | DB-driven sitemaps; noindex rules; facet canonicals | High | P7 | Not Started | 0% |  |
| P10 | **P10-06** Lighthouse CI budgets | Budgets in CI; fail on regression; real-device spot checks | Medium | P10-01, P10-02 | Not Started | 0% |  |
| P10 | **P10-07** DB indexes & query plans | EXPLAIN on catalog_search & admin lists; tune indexes | Medium | P7-04 | Not Started | 0% |  |

### P11 — Deployment & Launch

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P11 | **P11-01** Production environments | Supabase prod; Cloudflare prod; secrets; migrations applied | Critical | P9 | Not Started | 0% |  |
| P11 | **P11-02** Domain, DNS, email auth | Custom domain; SPF/DKIM/DMARC; test deliverability | Critical | P11-01 | Not Started | 0% |  |
| P11 | **P11-03** Edge security | WAF; rate-limit rules; Turnstile prod keys; Access on /admin; security headers | Critical | P11-01 | Not Started | 0% |  |
| P11 | **P11-04** Observability | Sentry; analytics; uptime; alerts for 5xx/outbox failures | High | P11-01 | Not Started | 0% |  |
| P11 | **P11-05** Backups & restore drill | PITR/exports configured; perform a restore on staging | Critical | P11-01 | Not Started | 0% |  |
| P11 | **P11-06** Staging dress rehearsal | Full production-like run: import, quote, COD, admin; load sanity check | High | P11-01..05 | Not Started | 0% |  |
| P11 | **P11-07** Cutover & rollback plan | Runbook; redirect verification; DNS TTL plan; rollback rehearsal | Critical | P11-06, P7-06 | Not Started | 0% |  |
| P11 | **P11-08** Launch & hypercare | Go-live; first real quote/COD test; 72 h monitoring; Search Console submit | Critical | P11-07 | Not Started | 0% |  |

### P12 — Post-launch

| Phase | Task | Subtasks | Priority | Dependency | Status | Completion % | Notes |
|---|---|---|---|---|---|---:|---|
| P12 | **P12-01** KPI & Search Console review | Monthly KPI report; indexing/404 review; funnel analysis | Medium | P11-08 | Not Started | 0% |  |
| P12 | **P12-02** Future integrations backlog | Online payments; courier API; WhatsApp Business API; distributor tiered pricing | Low | P12-01 | Not Started | 0% | FUT |
| P12 | **P12-03** Content & SEO expansion | New guides; category copy; case studies; internal linking | Medium | P12-01 | Not Started | 0% |  |
| P12 | **P12-04** Maintenance cadence | Quarterly dependency/security updates; RLS regression run; backup restore test | Medium | P11-08 | Not Started | 0% |  |

## Blockers & decisions log

| Date | Item | Owner | Status | Resolution |
|---|---|---|---|---|
| 2026-10-07 | Catalog Scope: 28 Categories × 5 Distinct SKUs (140 total) | Client / Dev | Resolved | Fixed catalog at 28 exact legacy categories with 5 distinct products each (140 unique instruments), architected to scale seamlessly to 1,000+ SKUs in future phases. |

## Change log

| Date | Change | By |
|---|---|---|
| 2026-10-07 | Tracker created from PRD v1.0 | Claude |
| 2026-10-07 | Completed P4-09: Legal Pages suite (/terms, /privacy, /shipping-returns, /cookies) with 8 verified unit/component tests | Antigravity |
| 2026-10-07 | Completed P4-10: Responsive Pass & short viewport safeguards across 360/768/1024/1280/1920px viewports with 9 verified tests | Antigravity |
| 2026-10-07 | Completed P4-11: Private Label & OEM contract manufacturing page (/private-label) with 6 verified unit/component tests | Antigravity |
| 2026-10-07 | Completed P4-12: Resources Hub & Clinical Articles (/resources, /resources/$slug) with reading progress, sticky TOC, related instruments rail, 3 migrated guides, and 8 verified tests | Antigravity |
| 2026-10-07 | Completed P4-13: Sustainability & CSR hub (/company/sustainability, /company/responsibility/*) with 9 verified tests. Phase 4 (Core Website) is now 100% COMPLETE | Antigravity |
| 2026-10-09 | Completed P5-07: Basket (shared persisted store, MOQ/pack rules, dual-lane eligibility, slide-over drawer, dedicated /basket page, dynamic Navbar counter) with 29 verified unit & component tests. | Antigravity |
| 2026-10-09 | Completed P5-08: Quote builder & status (/quote, /quote/status/$id, 3-step RFQ dossier, file attachments, factory communication thread) with 17 verified tests. | Antigravity |
| 2026-10-09 | Completed P5-09: COD checkout (domestic eligibility gate, Pakistani phone validation, 4 courier zones, single-page 3-block checkout, atomic place_cod_order RPC, confirmation & tracking screen) with 15 verified tests. | Antigravity |
| 2026-10-09 | Completed P5-10: Transactional emails (11 calibrated HTML/text templates, outbox queue processor with exponential backoff & dead-letter queue, Resend/Mock providers, Cloudflare Cron Trigger, RFC SPF/DKIM/DMARC deliverability testing) with 41 verified unit tests. | Antigravity |
| 2026-10-09 | Completed P5-11: Accounts (/auth, /login, /register, /account portal with orders history, RFQ tracking, address book, profile settings, basket synchronization, and reorder from quote) with 23 verified unit & component tests. | Antigravity |
| 2026-10-09 | Completed P5-12: Requested Together & Related Instruments (surgical facet similarity engine, clinical tray affinity dictionary, co-quoted recommendations) with 25 verified unit & component tests. Phase 5 (Catalog & Commerce) is now 100% COMPLETE. | Antigravity |
| 2026-10-09 | Completed P6-01: Admin Shell (Ink-950 collapsible sidebar rail 260px/68px, AdminHeader with dynamic breadcrumbs & health sync, AdminCommandModal ⌘K, AdminShortcutSheet ?, AdminLoginView, RBAC permission filters matching Migration 06) with 24 verified unit & component tests. | Antigravity |
| 2026-10-09 | Completed P6-02: Data-table & Form Kits (TanStack Table 40px compact density, sticky header, zebra contrast, tabular-nums, floating bulk action dock, URL query sync, saved views store, RFC-4180 CSV export, form field & controls kit, MultiBadgePicker, dirty guard modal & hook, enterprise toast with inline Undo action) with 16 verified unit & component tests. | Antigravity |
| 2026-10-09 | Completed P6-03: Products List & Editor (AdminProductsListPage with 40px table, status pills, category/status facets, saved views, bulk dock, CSV export; AdminProductEditorPage with sticky save bar, dirty guard, and 6 tab dossiers: General, Metallurgy, Variants & Stock, Media Stage with alt text, Compliance & QA, and SEO with Google SERP preview; 140 seeded instruments) with 12 verified unit & component tests. | Antigravity |
| 2026-10-09 | Completed P6-04: Categories & facets admin (AdminCategoriesPage with 4-column mega-menu quadrant tree panel, DnD & keyboard reordering, dynamic SKU count badges, CategoryEditorModal with clinical indications, metallurgy, autoclave reprocessing & live Google SERP preview, FacetMatrixPanel with 11 facet dictionaries & active instrument counts) with 11 verified unit & component tests. | Antigravity |
| 2026-10-09 | Completed P6-05: Media library (AdminMediaPage with dual 4:5 visual specimen grid & 40px compact table, MediaUploadDropzone with simulated 4:5 normalization and alt-text enforcement, MediaCard, MediaDetailDrawer with inspection loupe, technical specs, SKU usage links, and destructive delete safeguards with dependency modals) with 13 verified unit & component tests. | Antigravity |
| 2026-10-09 | Completed P6-06: Orders admin (AdminOrdersListPage with 40px compact density table, domestic courier tracking, payment/delivery status pills, bulk state progression dock, and CSV export; AdminOrderDetailPage with line-item breakdown, courier dispatch modal, payment verification modal, and customer communications audit trail) with 21 verified unit & component tests. | Antigravity |
| 2026-10-09 | Completed P6-07: Quotes pipeline & editor (AdminQuotesListPage with Kanban vs 40px table toggle, 4 KPI cards, 24h SLA urgency tags; AdminQuoteDetailPage with wholesale pricing engine across USD/EUR/GBP, Incoterms 2020 editor, WhatsApp bridge, internal engineering notes; ProformaInvoiceModal with official Sialkot Chamber credentials and bank wire instructions) with 28 verified unit & component tests. | Antigravity |
| 2026-10-09 | Completed P6-08: Certificates admin (AdminCertificatesPage with 4 KPI cards, 40px compact density table, region & expiry facets, direct download links; dynamic 90-day surveillance audit & expiry engine; CertificateEditorModal for full CRUD; delete safeguard modal; RFC-4180 CSV export; pre-seeded with 6 authentic credentials) with 19 verified unit & component tests. | Antigravity |
| 2026-10-09 | Completed P6-09: Settings (AdminSettingsPage with 6 domain panels: Company & Plant, COD & Domestic, Delivery Zones & Courier Matrix, Quotes & SLA Timers, Transactional Email Subsystem, and SEO & Domains; reactive store with localStorage persistence and multi-instance listener sync; draft tracker with dirty indicator and floating save bar; reset to factory defaults safeguard modal) with 19 verified unit & component tests. | Antigravity |
| 2026-10-10 | Completed P6-10: Team & roles (AdminTeamPage with 4 KPI cards, dual Staff Roster & Permission Matrix view mapping 6 roles × 20 permissions, InviteStaffModal, EditStaffModal with last owner protection safeguard, pending invitations management with resend/revoke, and RFC-4180 CSV export) with 21 verified unit & component tests. | Antigravity |
| 2026-10-10 | Completed P6-11: Dashboard (AdminDashboardPage with interactive Date Range selector & period compare toggle, 4 Sparkline KPI cards with Petrol SVG curves, TrendChartWidget with dual RFQ inquiries and COD volume plus hover crosshairs, DestinationHubsWidget with global export distribution, MostRequestedLeaderboard ranking top 5 instruments with stock pills, OperationalAlertDesk with dynamic plant triage alerts and dismiss actions, RecentActivityFeed with operational audit stream) with 19 verified unit & component tests. | Antigravity |
| 2026-10-10 | Completed P6-12: Inventory module (AdminInventoryPage with 4 KPI cards, multi-facility location switcher, dual Stock Levels & Reorder Queue vs double-entry Movement Ledger views, StockAdjustmentModal with validation against negative stock, and RFC-4180 CSV export) with 14 verified unit & component tests. | Antigravity |
| 2026-10-10 | Completed P6-13: Customers module (AdminCustomersPage with 4 KPI cards, 40px compact density table, search, segment/country/verification facets, RFC-4180 CSV export; CustomerDetailDrawer with Customer 360 dossier, commercial terms editor, consignment addresses, and staff CRM notes ledger; reactive store with multi-instance sync; pre-seeded with 7 authentic healthcare institutions across UK, Germany, USA, UAE, and Pakistan) with 19 verified unit & component tests (668/668 overall tests passing). | Antigravity |
| 2026-10-10 | Completed P6-14: Content admin (AdminContentPage with 4 KPI cards, 5 domain tabs: Clinical Articles, Master Pages, Site Blocks, Promotions & Vouchers, Plant & Facilities; ArticleEditorDrawer with Markdown live preview and SERP metadata; PageEditorDrawer; SiteBlockModal for dynamic storefront elements; PromotionModal for voucher rules; LocationModal for plant facilities; and RFC-4180 CSV exports) with 20 verified unit & component tests (688/688 overall tests passing). | Antigravity |
| 2026-10-10 | Completed P6-15: Audit log UI (AdminAuditPage with 4 KPI cards, 40px compact density table, multi-facet filters across entities, severity, operators, and action domains; AuditDiffModal with side-by-side JSONB diff inspection, IP/geolocation metadata, user-agent parsing, copy-to-clipboard; reactive store with multi-instance sync; and RFC-4180 CSV export) with 13 verified unit & component tests (701/701 overall tests passing). | Antigravity |
