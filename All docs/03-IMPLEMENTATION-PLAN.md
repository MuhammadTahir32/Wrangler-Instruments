# Implementation Plan
### Wrangler Surgical Instruments — Webstore & Admin · v1.0

How the PRD gets built. Task IDs (`P2-03`…) match `04-ROADMAP.md` and `05-PROGRESS-TRACKER.md`.

> **Approach:** build the **data and rules first** (Supabase), the **design system second**, then vertical slices (catalog → quote → COD → admin) so the riskiest business flows are testable early. Motion polish comes *after* the flows work, on a stable layout.

---

## 1. Engineering principles
1. **Server owns money, stock and state.** Prices, eligibility and status transitions are decided in SQL functions called from server functions; the client only displays.
2. **Tokens, not values.** Colors, radii, durations and heights come from `styles/tokens.css`. No raw hex/px in components.
3. **One styling system.** Tailwind v4 + CVA variants + a tiny `@utility` set. No ad-hoc stylesheets.
4. **Feature-first folders;** shared primitives only when used twice.
5. **Static equivalents for all motion.** Content must be readable without JS animation.
6. **Everything validated twice:** Zod at the edge, constraints in Postgres.
7. **Strict TypeScript,** generated Supabase types, no `any` in `server/` or `features/`.

---

## 2. Project setup (`P2`)

| Step | Detail |
|---|---|
| **Spike (`P2-01`)** | Scaffold TanStack Start; deploy "hello SSR + one server function + env var + Supabase read" to a Cloudflare Worker (staging). Confirm: SSR streaming, cookies (Supabase SSR auth), bundle size, cold start, `nodejs_compat` needs. **Go/no-go gate** for the stack; fallback documented in PRD R1 |
| Tooling (`P2-02`) | pnpm workspace (single app + `supabase/`), TypeScript strict, ESLint (typescript-eslint, react-hooks, jsx-a11y, Tailwind plugin), Prettier (+ Tailwind class sorting), Husky + lint-staged, `commitlint` optional |
| UI foundation (`P2-02`) | Tailwind v4, `shadcn init` (New York style, CSS variables → mapped to our semantic tokens), Radix, Lucide, `class-variance-authority`, `tailwind-merge`, `clsx` |
| Styles (`P2-03`) | Create the four files (`tokens/base/utilities/vendor`) from the Brand Theme; add stylelint; add ESLint rule/allow-list for arbitrary values; CI fails on violation |
| Env (`P2-05`) | `.dev.vars` (local), Wrangler secrets (staging/prod); typed env loader (Zod) that fails fast; **service-role key only in server env** |
| CI (`P2-06`) | GitHub Actions: install → typecheck → lint → unit → build → preview deploy → Playwright smoke → axe; Supabase migration check on PR |
| Testing harness (`P2-08`) | Vitest + Testing Library, Playwright (Chromium/WebKit/Firefox), `@axe-core/playwright`, SQL tests (pgTAP) for RLS |

---

## 3. Architecture

### 3.1 Rendering & data strategy
| Route group | Rendering | Data | Caching |
|---|---|---|---|
| Marketing pages (home, company, quality, solutions) | SSR (streamed) | Route loader → Supabase (certs, locations, blocks) | Edge cache, SWR |
| Catalog (`/products`, `/categories/$slug`, `/products/$slug`) | SSR | Loader calls `catalog_search` RPC / product query; TanStack Query hydrates | Edge cache with short TTL for listings, longer for PDP; purge on admin publish |
| Quote / cart / checkout | SSR shell + client store | Server functions for submit | `no-store` |
| Account | SSR with auth guard | Supabase (RLS as user) | `no-store` |
| Admin | SSR guard + client-heavy | TanStack Query + Table, RLS as staff | `no-store`, `noindex` |

### 3.2 Server-function conventions
```
createServerFn({ method: 'POST' })
  .validator(zodSchema)          // shared with the form
  .handler(async ({ data, context }) => {
    // 1 verify Turnstile  2 rate-limit (KV)  3 call SQL function with service role
    // 4 map errors → { code, message, fieldErrors }  5 enqueue email
  })
```
- Public writes only through these. Admin writes use the **user's JWT** (RLS enforces) except for privileged operations (importer, role changes) which run server-side after a permission check.
- Idempotency keys on order and quote submission.

### 3.3 State
Server state: TanStack Query. URL state: Router search params (validated). Cart/quote basket: a small store (`zustand` or TanStack Store) with `localStorage` persistence and schema versioning. No global client store beyond that.

---

## 4. Routing (`P2-04`)
File-based layouts: `_site` (public, with Lenis + motion provider), `_account`, `_admin` (no Lenis/GSAP; separate lazy chunk), `_auth`. Every route defines `pendingComponent`, `errorComponent`, `notFoundComponent`, and `head()` (SEO). Search-param schemas for listing/quote. Redirect map handled in a Worker middleware (data from a static JSON generated in `P7-06`).

---

## 5. Design system implementation (`P1`, `P2-03`, `P4-02`)
1. Commit tokens (Brand Theme §5) + fonts. Add a **token test**: computes WCAG contrast for every documented pair and fails CI below AA (`P1-03`).
2. Build primitives from shadcn, restyled by token, each with the 7 states: Button, Input, Textarea, Select/Combobox, Checkbox/Radio/Switch, Tabs, Dialog, Drawer (Vaul-style), Dropdown, Popover, Tooltip, Toast, Command, Table, Badge/StatusPill, Skeleton, Breadcrumb, Pagination.
3. Build **patterns**: `SectionFrame` (+`section-frame`/`section-flow` utilities), `RulerEdge`, `Plate`, `SpecTable`, `CertTag`, `DimensionCallout`, `Eyebrow`, `PageHeader`.
4. A **living style page** (`/_dev/system`, excluded from production) shows every component × state × theme — it doubles as the visual-regression baseline.
5. **Skiper UI:** evaluate per component; copy source into `components/patterns/`, restyle to tokens, delete unused motion code. Only adopt where it saves meaningful time (e.g., a menu, marquee, or gallery interaction).

---

## 6. Animation architecture (`P2-07`, `P4-04`, `P8`)
```
motion/
  tokens.ts            durations, eases (mirrors CSS tokens)
  LenisProvider.tsx    Lenis + gsap.ticker + ScrollTrigger.update (single RAF), disabled on reduced-motion & in admin
  useMotion.ts         useGSAP + gsap.matchMedia presets: 'desktop' | 'mobile' | 'reduce'
  Reveal.tsx           data-reveal wrapper (up | fade | mask) using one shared ScrollTrigger batch
  SplitHeading.tsx     SplitText line masks
  PinnedStory.tsx      pinned scrub timeline, steps array, static fallback
  LazyMotionRoot.tsx   Framer LazyMotion(domAnimation)
```
**Rules:** one Lenis instance; GSAP only inside `useGSAP` with scoped refs; kill/refresh triggers on route change and after font/image load; `data-lenis-prevent` on dialogs, drawers, comboboxes, tables with their own scroll; GSAP code lazily imported after first paint for below-the-fold sections; each animated section exports a **static layout** that renders when `matchMedia('(prefers-reduced-motion: reduce)')` matches.
**Verification:** profile in Chrome Performance (no long tasks > 50 ms during scroll), measure CLS/INP with animations on, test throttled CPU (4×).

---

## 7. Supabase implementation (`P3`)

### 7.1 Migration order
1. Extensions (`pg_trgm`, `unaccent`, `pgcrypto`) · enums · helper functions (`updated_at`, `has_permission`).
2. Catalog: `categories`, `products`, `product_variants`, `product_images`, `product_documents`, `facet_types/values`, `product_facet_values`, `certificates`, `product_certificates`, `inventory_levels`, `inventory_movements`.
3. People: `profiles`, `customers`, `addresses`, `roles`, `role_permissions`, `staff_members`.
4. Commerce: `orders`, `order_items`, `order_status_history`, `payments`, `cod_collections`, `delivery_zones`.
5. Quotes: `quotes`, `quote_items`, `quote_messages`, `quote_attachments`, `quote_status_history`.
6. Content/system: `articles`, `pages`, `site_blocks`, `promotions`, `locations`, `store_settings`, `inquiries`, `email_outbox`, `audit_log`.
7. Indexes: `products(slug)`, `products(status, primary_category_id)`, GIN on `search`, trigram on name/sku, `product_facet_values(facet_value_id, product_id)`, `orders(status, placed_at)`, `quotes(status, created_at)`.
8. Triggers: audit, status history, stock movement writes, `search` tsvector maintenance.

### 7.2 SQL functions (business rules live here)
| Function | Responsibility |
|---|---|
| `catalog_search(params jsonb)` | Filters + full-text + sort + pagination; returns items, total, and **disjunctive facet counts** (each facet's counts ignore its own selection) |
| `place_cod_order(payload jsonb, idem_key text)` | Re-price from DB, verify COD eligibility/zone, lock stock rows (`FOR UPDATE`), reserve, insert order/items/payment/history, return number; idempotent |
| `submit_quote(payload jsonb)` | Validate items, create quote + items + status history, generate number + magic-link token (hashed) |
| `transition_order(order_id, to_status, actor)` / `transition_quote(...)` | Enforce legal transitions, write history, adjust stock (release on cancel, deduct on dispatch) |
| `adjust_stock(variant_id, delta, reason)` | Ledger write + level update, never negative |
| `custom_access_token_hook(event)` | Injects `app_role` into the JWT |

### 7.3 Auth & authorization (`P3-06`, `P3-07`)
- Roles: `owner, admin, sales, catalog_manager, content_editor, viewer`; permission strings `module.action` (e.g., `orders.write`).
- First owner bootstrapped by a one-off script; staff invited by email; **TOTP required** for `owner`/`admin`.
- RLS: default deny; public read via views for active catalog/published content; customers read own rows; staff by `has_permission`; write policies per module; **no anon insert on orders/quotes/inquiries**.
- Magic-link views (`/quote/status/$token`, `/order/status/$token`): token hashed in DB, looked up by a server function that returns a minimal DTO.

### 7.4 Storage (`P3-08`)
`product-media` (public; path `products/{id}/{uuid}.webp`), `documents` (public), `quote-attachments` (private; signed URLs 15 min). Upload via signed upload URLs from server functions; allow-list MIME/size; virus-scan hook `FUT`.

### 7.5 Tests (`P3-09`)
pgTAP: anon can read only active catalog; anon cannot insert orders; customer cannot read others' orders; `sales` cannot edit settings; `catalog_manager` cannot see orders; stock never negative; illegal transitions rejected; idempotent order placement returns the same order. **Gate:** all pass before any public deploy.

---

## 8. Website implementation (`P4`)
**Order:** app shell → section utilities → Home (static, then motion) → trust pages (Quality, Certifications, About) → Solutions/Single-Use → Contact → legal → responsive pass → NOW pages (Private label, Resources, CSR).
- Navbar: transparent over hero → solid on scroll (GSAP `ScrollTrigger` class toggle), `inert` background when mega-menu/mobile sheet is open, roving focus in menus.
- Certifications page reads `certificates` (so admin edits propagate).
- Contact form → `submit_inquiry` server function (Turnstile, Zod, outbox email).
- Home section data (hero copy, stats, markets) from `site_blocks` so the client can edit without a deploy `NOW`; MVP may hardcode with a typed config.

---

## 9. Catalog & commerce (`P5`)

### 9.1 Listing & facets (`P5-01…P5-05`)
URL ⇄ state via a Zod search schema (`q, category, facets[key]=v1,v2, sort, view, page`). Loader calls `catalog_search`; facet rail renders counts; selecting a facet navigates (no full reload), keeps scroll, and shows skeletons without layout jump. Mobile facet sheet applies on "Show N results". Table view uses a virtualized list only if rows > 100 (24/page makes this unnecessary at MVP). Command palette searches `catalog_search` with debounce + category/page shortcuts.

### 9.2 PDP (`P5-06`)
Gallery with keyboard/zoom; spec table generated from typed columns + facet values; documents list; cert chips; JSON-LD; sticky mobile action bar; variant selector updates URL (`?v=`).

### 9.3 Basket & quote (`P5-07`, `P5-08`)
Basket store enforces MOQ/pack-size, merges duplicates, shows lane eligibility ("COD available / Quote only") per line. Quote form is a multi-section single page with autosave to `sessionStorage`; attachments upload to a staging path before submit; server function `submit_quote`; success page shows number + status link.

### 9.4 COD checkout (`P5-09`)
Gate computed on the server (`/checkout` loader returns eligibility + reasons). Form → `place_cod_order`. Post-order: confirmation page, email, status link. **Payment abstraction:** `server/payments/index.ts` exports `PaymentMethod { id, canUse(order), place(order) }` with `cod` implemented; online providers later add methods + webhook routes.

### 9.5 Email (`P5-10`)
Templates (React Email or plain MJML-free HTML) for: quote received, quote sent, quote message, order received, order status changes, staff alerts. `email_outbox` rows processed by a Cloudflare Cron Trigger / Supabase scheduled function with retries and dead-letter status.

---

## 10. Admin implementation (`P6`)
1. **Shell:** auth guard (staff + permission), sidebar from a permission-filtered config, header with command palette (`⌘K`), breadcrumbs, theme `data-theme="admin"`.
2. **Data-table kit:** TanStack Table wrapper with server-side pagination/sort/filter, URL-synced state, column visibility, density toggle, saved views (stored per user), row selection + bulk actions bar, export CSV. All admin lists use it → consistent UX, less code.
3. **Form kit:** TanStack Form + Zod, field components, dirty-state guard, autosave drafts for products, optimistic mutation + undo toast.
4. **Modules** in the order: Products → Categories/Facets → Media → Orders → Quotes → Certificates → Settings → Team → Dashboard → (NOW) Inventory, Customers, Content, Audit, PDFs, Quote→Order.
5. **Dashboard:** SQL views (`v_kpi_daily`, `v_top_requested`, `v_quotes_by_country`) → chart components (Recharts or visx, themed by tokens) with one-hue palette; skeletons; empty states.
6. **Realtime** badges for new quotes/orders (subscribe only in admin).
7. **PDFs (`P6-16`):** `pdf-lib`-based generator in a server function (quotation, packing slip); no headless browser.

---

## 11. Data migration (`P7`)
Importer CLI + admin UI: parse WooCommerce export → normalize names/sizes → map categories/facets (via the taxonomy sheet from `P0-06`) → create products/variants → fetch images → normalize (trim, pad 4:5, background unify) → upload → write redirect map → **dry run report** (counts, missing images, duplicates, collisions) → fix loop → production import. Idempotent (re-runnable by `source_id`).

---

## 12. Testing strategy (`P9`, continuous)
| Layer | Tooling | Targets |
|---|---|---|
| Unit | Vitest | Zod schemas, formatters, basket rules, motion presets |
| Component | Testing Library | 7 states per primitive, keyboard behavior |
| DB | pgTAP | RLS, transitions, stock, idempotency |
| E2E | Playwright | Quote submit (guest), COD order (eligible/ineligible), admin order lifecycle, product CRUD, role limits |
| Accessibility | axe in CI + manual | Every template; keyboard-only run; NVDA + VoiceOver; zoom 200–400%; reduced-motion |
| Visual | Playwright screenshots on the style page | Token regressions |
| Performance | Lighthouse CI + WebPageTest runs | Budgets in §14 |
| Security | Dependency audit, secret scan, header check, manual abuse tests (rate limit, upload) | Pre-launch review |

## 13. Accessibility implementation
Skip link, landmarks, focus management on route change (focus main heading), `aria-live` for results/toasts, focus trap/return in dialogs, error summary on forms, visible focus everywhere, 24 px minimum targets, pinned story with static equivalent and keyboard step controls, Lenis never captures keyboard scrolling. Component stories list keyboard/pointer/touch behavior and are the acceptance evidence.

## 14. SEO & performance implementation (`P10`)
- **SEO:** `head()` per route from data; JSON-LD builders in `lib/seo`; `/sitemap.xml` Worker route (index + per-type sitemaps from DB); `robots.txt`; canonical rules; OG images (static per template at MVP); redirect middleware; Search Console + Bing verification; post-launch monitoring of 404s.
- **Performance budgets:** LCP < 2.5 s, INP < 200 ms, CLS < 0.1; Home initial JS ≤ ~180 KB gz; no GSAP in critical path; hero image AVIF preloaded; fonts subset/preloaded; images with intrinsic dimensions; Query `staleTime` tuned; DB query plans reviewed (`EXPLAIN`) for `catalog_search`.

## 15. Cloudflare deployment (`P11`)
`wrangler.jsonc` with `staging`/`production`; Workers custom domain; Images transformations; Turnstile site/secret keys per env; KV namespace for rate limits; Cron Triggers; WAF managed rules + rate-limit rules on `/api`, auth and form endpoints; **Cloudflare Access** policy on `/admin*` (optional second factor); cache rules (bypass for `/admin`, `/account`, `/checkout`, `/quote`); security headers via Worker; preview deployments per PR; production deploy requires approval and keeps the previous version for instant rollback.

## 16. Production hardening checklist (`P11`)
- [ ] RLS tests green; service role not in client bundle (bundle grep in CI)
- [ ] Turnstile + rate limits on all public writes
- [ ] MFA enforced for owner/admin; Access on `/admin`
- [ ] CSP, HSTS, Referrer-Policy, Permissions-Policy, X-Content-Type-Options
- [ ] Upload allow-list/size caps verified
- [ ] Backups/PITR enabled, **restore drill performed**
- [ ] SPF/DKIM/DMARC pass; test transactional emails
- [ ] Error tracking + alerting (uptime, error rate, failed outbox)
- [ ] Redirect map live; 404 monitor on
- [ ] Legal pages + cookie notice match analytics used
- [ ] Rollback rehearsed; runbook written (deploy, rollback, restore, rotate keys)

## 17. Dependency graph (critical path)
```
P0 sign-off ─► P1 design freeze ─► P4/P5 UI ─┐
P2 setup ─► P3 Supabase ─► P5 commerce ─► P6 admin ─► P7 import ─► P9 QA ─► P11 launch
                         └► P6 (needs schema + RLS)      P8 motion polish ─┘ (parallel after P4/P5 stable)
P0-03/04 (export, assets) ─► P7 ;  P0-05 (crawl) ─► P7-06 redirects ─► P11 cutover
```

## 18. Definition of Done (any task)
Typed and linted · uses tokens only · 7 states + keyboard behavior verified · responsive at 360 / 768 / 1280 / 1920 · reduced-motion path works · loading/empty/error states exist · tests added (unit/E2E/SQL as applicable) · axe clean · no new CSS outside the four files/CVA · tracker updated.
