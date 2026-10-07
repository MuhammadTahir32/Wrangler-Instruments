-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 02: FACETS & STOCK
-- Task: P3-02 · Parent Plan: 03-IMPLEMENTATION-PLAN.md (§7.1)
-- Procurement Facets · Certificate Tracking · Multi-Location Inventory Ledger
-- ====================================================================

-- 1. TABLE: FACET_TYPES (11 Procurement Facet Dictionaries)
CREATE TABLE IF NOT EXISTS public.facet_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,                       -- e.g., 'grade', 'material', 'application', 'tip-style'
  name TEXT NOT NULL,                             -- e.g., 'Clinical Grade', 'Material Alloy'
  filter_type TEXT NOT NULL DEFAULT 'multi-select', -- 'multi-select', 'single-select', 'boolean', 'range'
  sort_order INT NOT NULL DEFAULT 0,
  is_searchable BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_facet_types_updated_at
  BEFORE UPDATE ON public.facet_types
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 2. TABLE: FACET_VALUES
CREATE TABLE IF NOT EXISTS public.facet_values (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facet_type_id UUID NOT NULL REFERENCES public.facet_types(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,                             -- e.g., 'aisi-420-german-steel', 'curved', '1x2-teeth'
  value TEXT NOT NULL,                            -- e.g., 'German Stainless Steel (AISI 420)'
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_facet_type_value UNIQUE (facet_type_id, slug)
);

-- 3. TABLE: PRODUCT_FACET_VALUES (Disjunctive Filter Junction)
CREATE TABLE IF NOT EXISTS public.product_facet_values (
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  facet_value_id UUID NOT NULL REFERENCES public.facet_values(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (product_id, facet_value_id)
);

-- 4. TABLE: CERTIFICATES (ISO 13485, CE MDR, UKCA, FDA Establishment Registrations)
CREATE TABLE IF NOT EXISTS public.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,                       -- e.g., 'iso-13485-2016', 'ce-mdr-class-ir'
  name TEXT NOT NULL,                             -- e.g., 'ISO 13485:2016 Medical Devices QMS'
  issuing_body TEXT NOT NULL,                     -- e.g., 'TUV SUD', 'BSI Group', 'US FDA'
  certificate_number TEXT NOT NULL,
  valid_from DATE NOT NULL,
  valid_until DATE NOT NULL,
  document_url TEXT,
  scope_description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_certificates_updated_at
  BEFORE UPDATE ON public.certificates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 5. TABLE: PRODUCT_CERTIFICATES (Product Regulatory Bindings)
CREATE TABLE IF NOT EXISTS public.product_certificates (
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  certificate_id UUID NOT NULL REFERENCES public.certificates(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (product_id, certificate_id)
);

-- 6. TABLE: INVENTORY_LEVELS (Multi-Location Available Stock)
CREATE TABLE IF NOT EXISTS public.inventory_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  location_code TEXT NOT NULL DEFAULT 'SIALKOT_CENTRAL', -- 'SIALKOT_CENTRAL', 'LAHORE_DISPATCH', 'UK_EU_TRANSIT'
  on_hand_quantity INT NOT NULL DEFAULT 0 CHECK (on_hand_quantity >= 0),
  allocated_quantity INT NOT NULL DEFAULT 0 CHECK (allocated_quantity >= 0),
  reorder_threshold INT NOT NULL DEFAULT 10 CHECK (reorder_threshold >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_variant_location UNIQUE (variant_id, location_code),
  CONSTRAINT chk_allocated_within_on_hand CHECK (on_hand_quantity >= allocated_quantity)
);

CREATE TRIGGER set_inventory_levels_updated_at
  BEFORE UPDATE ON public.inventory_levels
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 7. TABLE: INVENTORY_MOVEMENTS (Immutable Double-Entry Ledger)
CREATE TABLE IF NOT EXISTS public.inventory_movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  location_code TEXT NOT NULL,
  delta INT NOT NULL,                             -- Positive for incoming/returns, Negative for dispatches
  reason TEXT NOT NULL,                           -- 'batch_receipt', 'order_reservation', 'dispatch', 'audit_correction'
  reference_id TEXT,                              -- Order Number, Inbound Batch ID, or Return RMA
  actor_id UUID,                                  -- Staff UUID or system automation
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. INDEXES FOR LIGHTNING DISJUNCTIVE COUNTS & INVENTORY LOOKUPS
CREATE INDEX IF NOT EXISTS idx_facet_types_slug ON public.facet_types (slug);
CREATE INDEX IF NOT EXISTS idx_facet_values_type ON public.facet_values (facet_type_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_facet_values_slug ON public.facet_values (slug);

-- Crucial composite indexes for disjunctive facet counts in catalog_search RPC
CREATE INDEX IF NOT EXISTS idx_pfv_facet_product ON public.product_facet_values (facet_value_id, product_id);
CREATE INDEX IF NOT EXISTS idx_pfv_product_facet ON public.product_facet_values (product_id, facet_value_id);

CREATE INDEX IF NOT EXISTS idx_certificates_active ON public.certificates (is_active, valid_until);
CREATE INDEX IF NOT EXISTS idx_product_certificates_cert ON public.product_certificates (certificate_id);

CREATE INDEX IF NOT EXISTS idx_inventory_variant ON public.inventory_levels (variant_id, location_code);
CREATE INDEX IF NOT EXISTS idx_inventory_low_stock ON public.inventory_levels (variant_id)
  WHERE (on_hand_quantity - allocated_quantity) <= reorder_threshold;

CREATE INDEX IF NOT EXISTS idx_movements_variant ON public.inventory_movements (variant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_movements_reference ON public.inventory_movements (reference_id);
