-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 11: TUNED QUERY PLAN INDEXES
-- Task: P10-07 · Specification: 01-PRD.md (§15.4) & 03-IMPLEMENTATION-PLAN.md (§14)
-- Composite Covering Indexes · Inverted Facet Joins · Zero-Heap Index-Only Scans
-- ====================================================================

-- --------------------------------------------------------------------
-- 1. PUBLIC CATALOG & FACET SEARCH OPTIMIZATIONS
-- --------------------------------------------------------------------

-- A. Composite Category + Status Filter Index
-- Optimizes public catalog listing queries filtering by category and status
CREATE INDEX IF NOT EXISTS idx_products_status_category_created
  ON public.products (status, primary_category_id, created_at DESC)
  WHERE status = 'active';

-- B. Covering Index for Primary Specimen Image Subquery
-- Allows PostgreSQL to resolve primary image URL entirely from the B-Tree index
-- via Index-Only Scan without reading heap pages (zero buffer I/O).
CREATE INDEX IF NOT EXISTS idx_images_primary_covering
  ON public.product_images (product_id, is_primary DESC, sort_order ASC)
  INCLUDE (url);

-- C. Covering Index for Variant Counts & Pricing Aggregations
-- Allows instant execution of active variant count and min dual-lane prices in catalog_search
CREATE INDEX IF NOT EXISTS idx_variants_product_pricing_covering
  ON public.product_variants (product_id, is_active)
  INCLUDE (base_price_pkr, base_price_usd, is_cod_eligible, is_export_eligible);

-- D. Inverted Facet-to-Product Join Index
-- Accelerates disjunctive facet aggregation by indexing facet_value_id -> product_id
CREATE INDEX IF NOT EXISTS idx_pfv_facet_product
  ON public.product_facet_values (facet_value_id, product_id);

-- E. Facet Values Type & Slug Lookup Index
-- Accelerates facet slug filtering in catalog_search
CREATE INDEX IF NOT EXISTS idx_facet_values_type_slug
  ON public.facet_values (facet_type_id, slug);

-- F. Active Category Slug Resolution Index
CREATE INDEX IF NOT EXISTS idx_categories_active_slug
  ON public.categories (is_active, slug);

-- --------------------------------------------------------------------
-- 2. ADMINISTRATIVE DIRECTORATES & TRIAGE OPTIMIZATIONS
-- --------------------------------------------------------------------

-- A. Admin Products List: Status + Update Time
CREATE INDEX IF NOT EXISTS idx_products_status_updated
  ON public.products (status, updated_at DESC);

-- B. Admin Orders: Status + Courier Zone + Placement Date
-- Optimizes domestic COD order fulfillment queues and shipping manifest grouping
CREATE INDEX IF NOT EXISTS idx_orders_status_zone_placed
  ON public.orders (status, delivery_zone, placed_at DESC);

-- C. Admin Orders: Payment Status Filter
CREATE INDEX IF NOT EXISTS idx_orders_payment_status_placed
  ON public.orders (payment_status, placed_at DESC);

-- D. Admin Quotes: SLA First-Response Triage Queue
-- Optimizes the 24h SLA urgency monitor desk in the quotes directorate
CREATE INDEX IF NOT EXISTS idx_quotes_sla_triage
  ON public.quotes (status, assigned_staff_id, sla_first_response_due_at)
  WHERE status = 'submitted' AND first_responded_at IS NULL;

-- E. Admin Quotes: Customer & Placement History
CREATE INDEX IF NOT EXISTS idx_quotes_status_created
  ON public.quotes (status, created_at DESC);

-- F. Admin Customers: Verification & Country Triage
CREATE INDEX IF NOT EXISTS idx_customers_verification_created
  ON public.customers (verification_status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_customers_country_created
  ON public.customers (country, created_at DESC);

-- G. Admin Audit Log: Entity Type + Action History
CREATE INDEX IF NOT EXISTS idx_audit_log_entity_action_created
  ON public.audit_log (entity_type, action, created_at DESC);

-- H. Warehouse Inventory: Reorder Alert Triage
CREATE INDEX IF NOT EXISTS idx_inventory_reorder_triage
  ON public.inventory_levels (location_code, on_hand_quantity, allocated_quantity);

-- I. Delivery Zones: Active Courier Lookup Index
CREATE INDEX IF NOT EXISTS idx_delivery_zones_active_code
  ON public.delivery_zones (is_active, code);
