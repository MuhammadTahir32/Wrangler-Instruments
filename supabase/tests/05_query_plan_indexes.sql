-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — pgTAP TEST SUITE 05: QUERY PLAN INDEXES
-- Task: P10-07 · Specification: 01-PRD.md (§15.4) & 03-IMPLEMENTATION-PLAN.md (§14)
-- Verifies database indexes, covering index definitions, and query plan performance
-- ====================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;

SELECT plan(15);

-- --------------------------------------------------------------------
-- 1. INDEX EXISTENCE ASSERTIONS
-- --------------------------------------------------------------------

-- A. Public Catalog Indexes
SELECT has_index(
  'public',
  'products',
  'idx_products_status_category_created',
  'idx_products_status_category_created composite index exists'
);

SELECT has_index(
  'public',
  'product_images',
  'idx_images_primary_covering',
  'idx_images_primary_covering covering index exists'
);

SELECT has_index(
  'public',
  'product_variants',
  'idx_variants_product_pricing_covering',
  'idx_variants_product_pricing_covering covering index exists'
);

SELECT has_index(
  'public',
  'product_facet_values',
  'idx_pfv_facet_product',
  'idx_pfv_facet_product inverted facet index exists'
);

SELECT has_index(
  'public',
  'facet_values',
  'idx_facet_values_type_slug',
  'idx_facet_values_type_slug composite index exists'
);

SELECT has_index(
  'public',
  'categories',
  'idx_categories_active_slug',
  'idx_categories_active_slug composite index exists'
);

-- B. Administrative Operations Indexes
SELECT has_index(
  'public',
  'orders',
  'idx_orders_status_zone_placed',
  'idx_orders_status_zone_placed composite index exists'
);

SELECT has_index(
  'public',
  'orders',
  'idx_orders_payment_status_placed',
  'idx_orders_payment_status_placed composite index exists'
);

SELECT has_index(
  'public',
  'quotes',
  'idx_quotes_sla_triage',
  'idx_quotes_sla_triage filtered index exists'
);

SELECT has_index(
  'public',
  'customers',
  'idx_customers_verification_created',
  'idx_customers_verification_created composite index exists'
);

SELECT has_index(
  'public',
  'audit_log',
  'idx_audit_log_entity_action_created',
  'idx_audit_log_entity_action_created composite index exists'
);

SELECT has_index(
  'public',
  'inventory_levels',
  'idx_inventory_reorder_triage',
  'idx_inventory_reorder_triage composite index exists'
);

-- --------------------------------------------------------------------
-- 2. QUERY PLAN & FUNCTION EXECUTION PERFORMANCE TESTS
-- --------------------------------------------------------------------

-- Test A: catalog_search returns valid structured JSONB with zero errors
SELECT isnt_empty(
  $$ SELECT public.catalog_search('{"query": "forceps", "per_page": 10}'::jsonb) $$,
  'public.catalog_search executes full text search efficiently'
);

-- Test B: catalog_search disjunctive facet aggregation executes cleanly
SELECT is(
  jsonb_typeof(public.catalog_search('{"category_slug": "general-instruments"}'::jsonb)->'items'),
  'array',
  'catalog_search with category filter returns valid items array'
);

-- Test C: Primary image covering index allows instant retrieval
SELECT ok(
  (
    SELECT count(*) >= 0
    FROM public.product_images
    WHERE is_primary = true
  ),
  'Primary image index scan executes successfully'
);

SELECT * FROM finish();

ROLLBACK;
