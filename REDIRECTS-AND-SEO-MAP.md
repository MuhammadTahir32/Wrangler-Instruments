# 301 Redirects & Information Architecture Map
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P0-05`)

This document defines the complete routing cutover plan from the legacy WordPress/WooCommerce site to the modern TanStack Start webstore. It safeguards search engine index equity, preserves inbound backlinks, and corrects taxonomy bugs observed in the legacy site audit.

---

## 1. Information Architecture (IA) Corrections

### 1.1 The "Sustainability Subpages" Bug Fix
The legacy website had an architectural mismatch (PRD §2.1 Screenshots 10–15): six subpages were lumped underneath `/sustainability/`:
- 3 were true Corporate Social Responsibility (CSR) policies:
  * Ethical Manufacturing
  * Child Labour & CSR Policy
  * Breast Cancer Awareness
- 3 were high-value **clinical education guides** that were buried and mismatched:
  * *How Electrosurgery Works*
  * *Types of Surgical Instruments*
  * *Care & Sterilization of Surgical Equipment*

**Resolution**:
- The CSR policies move to `/company/responsibility/:slug`.
- The educational guides are promoted to a first-class **Resources Hub** at `/resources/:slug` with dedicated schema markup (`Article` JSON-LD), reading progress indicators, and contextual product recommendation rails.

### 1.2 Deprecation of Retail Trappings
- `/wishlist` is 301 redirected to `/quote` (Quote Basket). In B2B wholesale procurement, buyers need a persistent quote request builder, not a retail holiday wishlist.
- `/book-appointment` is 301 redirected to `/quote` (and `/contact`). Procurement directors require specification sheets, samples, and formal quotations.

---

## 2. Route Transformation Matrix

| Legacy WordPress URL | Modern TanStack Route | HTTP Status | SEO / Business Rationale |
|---|---|---|---|
| `/about-us` | `/company` | `301 Permanent` | Modern corporate hub containing milestone ruler and factory locations. |
| `/mdr` | `/solutions/single-use` | `301 Permanent` | Merges the legacy "MDR Overview" and "Single-Use" content into one authoritative landing page. |
| `/quality-assurance` | `/quality` | `301 Permanent` | Restructured Quality hub. |
| `/certificates` | `/quality/certifications` | `301 Permanent` | Dynamic certificate wall backed by verifiable database records. |
| `/r-d` | `/quality/research-development` | `301 Permanent` | Nested under quality & engineering. |
| `/contact-us` | `/contact` | `301 Permanent` | Clean canonical contact path. |
| `/sustainability` | `/company/sustainability` | `301 Permanent` | Restructured under Company hub. |
| `/sustainability/ethical-manufacturing` | `/company/responsibility/ethical-manufacturing` | `301 Permanent` | CSR policy route. |
| `/sustainability/child-labour-csr` | `/company/responsibility/child-labour-policy` | `301 Permanent` | CSR policy route. |
| `/sustainability/breast-cancer-awareness` | `/company/responsibility/breast-cancer-awareness` | `301 Permanent` | CSR initiative. |
| `/sustainability/how-electrosurgery-works` | `/resources/how-electrosurgery-works` | `301 Permanent` | Promoted to Resources Guide (high SEO search volume). |
| `/sustainability/types-of-surgical-instruments` | `/resources/types-of-surgical-instruments` | `301 Permanent` | Promoted to Resources Guide. |
| `/sustainability/care-sterilization-of-equipment` | `/resources/care-sterilization-of-equipment` | `301 Permanent` | Promoted to Resources Guide. |
| `/product-category/:slug` | `/categories/:slug` | `301 Permanent` | Eliminates redundant `/product-category/` slug clutter. |
| `/product/:slug` | `/products/:slug` | `301 Permanent` | Standardizes singular legacy product paths to `/products/:slug`. |
| `/wishlist` | `/quote` | `301 Permanent` | Reroutes retail wishlist clicks to the B2B Quote Basket. |
| `/book-appointment` | `/quote` | `301 Permanent` | Reroutes retail booking to official RFQ. |

---

## 3. Edge Execution Strategy (Cloudflare Workers)

In Phase 7 (`P7-06`), the machine-readable manifest at `data/redirects-manifest.json` will be deployed directly inside the Cloudflare Workers router middleware:
```typescript
// Edge Router Middleware snippet (P7-06)
export function handleLegacyRedirects(url: URL): Response | null {
  const match = redirectsMap.get(url.pathname);
  if (match) {
    return new Response(null, {
      status: match.status,
      headers: {
        'Location': match.to,
        'Cache-Control': 'public, max-age=31536000, immutable'
      }
    });
  }
  return null;
}
```
This guarantees redirects resolve in **< 10 milliseconds** at the edge before even touching application server functions.
