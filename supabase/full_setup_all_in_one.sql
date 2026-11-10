-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 01: CORE CATALOG
-- Task: P3-01 · Parent Plan: 03-IMPLEMENTATION-PLAN.md (§7.1)
-- Standards: ISO 13485:2016 · EU MDR 2017/745 Class Ir · US FDA 510(k)
-- ====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- 2. ENUMS
DO $$ BEGIN
  CREATE TYPE product_status AS ENUM ('draft', 'active', 'archived');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE reusable_or_single AS ENUM ('reusable', 'single_use');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE clinical_grade AS ENUM ('operating_room', 'ward_clinic', 'student_training');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE medical_device_class AS ENUM ('class_i', 'class_ir', 'class_iia', 'class_iib', 'class_iii');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. HELPER FUNCTIONS & TRIGGERS
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 4. TABLE: CATEGORIES (28 Clinical Categories)
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  description TEXT,
  hero_image_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 5. TABLE: PRODUCTS (Master Medical Instrument Model)
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku TEXT UNIQUE NOT NULL,                       -- Master Model Code (e.g., 'WS-DS-0100')
  legacy_sku TEXT,                                -- Legacy WooCommerce SKU mapping
  slug TEXT UNIQUE NOT NULL,                      -- Canonical URL slug
  name TEXT NOT NULL,                             -- Full Clinical Instrument Name
  primary_category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  status product_status NOT NULL DEFAULT 'draft',
  description TEXT,
  specifications JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Medical & Regulatory Standards
  clinical_grade clinical_grade NOT NULL DEFAULT 'operating_room',
  reusable_or_single reusable_or_single NOT NULL DEFAULT 'reusable',
  mdr_class medical_device_class NOT NULL DEFAULT 'class_ir',
  gmdn_code TEXT,                                 -- Global Medical Device Nomenclature
  udi_di TEXT,                                    -- Unique Device Identification (Device Identifier)
  ce_marked BOOLEAN NOT NULL DEFAULT true,
  fda_listed BOOLEAN NOT NULL DEFAULT true,
  ukca_marked BOOLEAN NOT NULL DEFAULT true,
  autoclavable BOOLEAN NOT NULL DEFAULT true,

  -- Surgical Anatomy & Engineering Dimensions
  blade_profile TEXT,                             -- e.g., 'Straight', 'Curved', 'Angled on Flat'
  curvature TEXT,                                 -- e.g., 'Curved', 'Semi-Curved', 'Straight'
  jaw_type TEXT,                                  -- e.g., '1x2 Teeth', 'Cross-Serrated', 'Atraumatic DeBakey'
  tip_configuration TEXT,                         -- e.g., 'Blunt/Blunt', 'Sharp/Blunt', 'Sharp/Sharp'
  working_end_length_mm NUMERIC(6, 2),
  total_length_mm NUMERIC(6, 2),
  weight_grams NUMERIC(6, 2),
  material_grade TEXT NOT NULL DEFAULT 'AISI 420 Martensitic Stainless Steel',
  finish_type TEXT NOT NULL DEFAULT 'Satin Anti-Glare',

  -- Full-Text Search Vector
  search_vector TSVECTOR,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 6. FULL-TEXT SEARCH VECTOR GENERATION TRIGGER
CREATE OR REPLACE FUNCTION products_search_trigger()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', unaccent(coalesce(NEW.name, ''))), 'A') ||
    setweight(to_tsvector('english', unaccent(coalesce(NEW.sku, ''))), 'A') ||
    setweight(to_tsvector('english', unaccent(coalesce(NEW.legacy_sku, ''))), 'B') ||
    setweight(to_tsvector('english', unaccent(coalesce(NEW.description, ''))), 'C') ||
    setweight(to_tsvector('english', unaccent(coalesce(NEW.material_grade, ''))), 'D');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tsvector_update_products
  BEFORE INSERT OR UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION products_search_trigger();

-- 7. TABLE: PRODUCT_VARIANTS (Sizes, Pack Sizes, Lane Eligibility & Currency Pricing)
CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku TEXT UNIQUE NOT NULL,                       -- Specific Variant SKU (e.g., 'WS-DS-0100-14')
  name TEXT NOT NULL,                             -- e.g., '14.5 cm (5 3/4 in) - Straight'
  size_label TEXT,                                -- e.g., '14.5 cm'
  variant_attributes JSONB NOT NULL DEFAULT '{}'::jsonb,

  -- Dual-Lane Commerce Pricing
  base_price_pkr NUMERIC(10, 2),                  -- Domestic Retail / COD Price in PKR
  base_price_usd NUMERIC(10, 2),                  -- Global Export Price in USD
  base_price_eur NUMERIC(10, 2),                  -- European Export Price in EUR
  base_price_gbp NUMERIC(10, 2),                  -- UK Export Price in GBP

  -- Order Quantity Rules
  moq_export INT NOT NULL DEFAULT 50,             -- Minimum Order Qty for B2B Export RFQ
  moq_domestic INT NOT NULL DEFAULT 1,            -- Minimum Order Qty for Domestic COD
  pack_size INT NOT NULL DEFAULT 1,               -- Standard Pack Unit (e.g., Box of 10)

  -- Lane Flags
  is_cod_eligible BOOLEAN NOT NULL DEFAULT false, -- True if available for domestic Cash-on-Delivery
  is_export_eligible BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_product_variants_updated_at
  BEFORE UPDATE ON public.product_variants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 8. TABLE: PRODUCT_IMAGES (Specimen Photography Standard 4:5)
CREATE TABLE IF NOT EXISTS public.product_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  url TEXT NOT NULL,
  alt_text TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  aspect_ratio TEXT NOT NULL DEFAULT '4:5',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. TABLE: PRODUCT_DOCUMENTS (CE Declarations, IFU Leaflets, Sterilization Guides)
CREATE TABLE IF NOT EXISTS public.product_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL,                    -- 'ifu', 'datasheet', 'ce_declaration', 'sterilization_guide'
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size_bytes BIGINT,
  mime_type TEXT NOT NULL DEFAULT 'application/pdf',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. INDEXES FOR HIGH-THROUGHPUT CATALOG QUERIES & FUZZY SEARCH
CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories (slug);
CREATE INDEX IF NOT EXISTS idx_categories_parent ON public.categories (parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_active_order ON public.categories (is_active, sort_order);

CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products (slug);
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products (sku);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (primary_category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products (status);
CREATE INDEX IF NOT EXISTS idx_products_search ON public.products USING GIN (search_vector);
CREATE INDEX IF NOT EXISTS idx_products_trgm_name ON public.products USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_trgm_sku ON public.products USING GIN (sku gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_variants_product ON public.product_variants (product_id);
CREATE INDEX IF NOT EXISTS idx_variants_sku ON public.product_variants (sku);
CREATE INDEX IF NOT EXISTS idx_variants_cod ON public.product_variants (is_cod_eligible) WHERE is_cod_eligible = true;
CREATE INDEX IF NOT EXISTS idx_variants_active ON public.product_variants (is_active);

CREATE INDEX IF NOT EXISTS idx_images_product ON public.product_images (product_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_documents_product ON public.product_documents (product_id);


-- ====================================================================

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


-- ====================================================================

-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 03: PEOPLE & ORDERS
-- Task: P3-03 · Parent Plan: 03-IMPLEMENTATION-PLAN.md (§7.1)
-- Customer Profiles · Delivery Zones · Domestic Orders · COD Reconciliation
-- ====================================================================

-- 1. ENUMS FOR COMMERCE & ORDER LIFECYCLE
DO $$ BEGIN
  CREATE TYPE order_status AS ENUM (
    'pending_verification', -- Placed, awaiting phone/OTP confirmation
    'confirmed',            -- Verified by customer/sales desk
    'processing',           -- Picked from warehouse & packaged
    'dispatched',           -- Handed over to courier
    'out_for_delivery',     -- Courier rider on route
    'delivered',            -- Successfully delivered to customer
    'cancelled',            -- Cancelled prior to delivery
    'returned_rto'          -- Return To Origin / delivery refused
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM (
    'pending',              -- Pending cash collection or gateway capture
    'authorized',           -- Pre-authorized on card
    'collected',            -- Cash collected by courier rider
    'remitted',             -- Courier deposited funds into company bank account
    'failed',               -- Payment or collection failed
    'refunded'              -- Refunded to customer
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE customer_segment AS ENUM (
    'domestic_retail',      -- Clinic / individual surgeon in Pakistan
    'hospital_institution', -- Hospital procurement department
    'export_distributor',   -- International B2B buyer (UK/EU/US)
    'oem_private_label'     -- Custom manufactured brand
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 2. TABLE: PROFILES (Linked to Supabase Auth Users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 3. TABLE: CUSTOMERS (Unified CRM entity supporting Guests & Registered users)
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  company_name TEXT,
  tax_id TEXT,                                    -- NTN (Pakistan) or VAT (UK/EU)
  country_code TEXT NOT NULL DEFAULT 'PK',
  segment customer_segment NOT NULL DEFAULT 'domestic_retail',
  is_verified BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4. TABLE: ADDRESSES
CREATE TABLE IF NOT EXISTS public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  address_type TEXT NOT NULL DEFAULT 'shipping' CHECK (address_type IN ('shipping', 'billing')),
  recipient_name TEXT NOT NULL,
  company_name TEXT,
  street_line_1 TEXT NOT NULL,
  street_line_2 TEXT,
  city TEXT NOT NULL,
  state_province TEXT NOT NULL,                   -- e.g., 'Punjab', 'Sindh', 'KPK'
  postal_code TEXT,
  country_code TEXT NOT NULL DEFAULT 'PK',
  phone TEXT NOT NULL,
  delivery_instructions TEXT,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_addresses_updated_at
  BEFORE UPDATE ON public.addresses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 5. TABLE: DELIVERY_ZONES (Domestic Courier Logistics)
CREATE TABLE IF NOT EXISTS public.delivery_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,                       -- e.g., 'ZONE_MAJOR_URBAN', 'ZONE_REGIONAL'
  name TEXT NOT NULL,                             -- 'Major Cities (Lahore, Karachi, Islamabad, Sialkot)'
  cities TEXT[] NOT NULL DEFAULT '{}',
  base_shipping_fee_pkr NUMERIC(10, 2) NOT NULL DEFAULT 350.00,
  free_shipping_threshold_pkr NUMERIC(10, 2) NOT NULL DEFAULT 5000.00,
  estimated_days TEXT NOT NULL DEFAULT '2-3 Business Days',
  is_cod_enabled BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_delivery_zones_updated_at
  BEFORE UPDATE ON public.delivery_zones
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 6. ORDER NUMBER SEQUENCE & GENERATOR
CREATE SEQUENCE IF NOT EXISTS order_number_seq START 1;

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
  current_year TEXT := to_char(CURRENT_DATE, 'YYYY');
  seq_num TEXT := lpad(nextval('order_number_seq')::TEXT, 5, '0');
BEGIN
  RETURN 'WS-PK-' || current_year || '-' || seq_num;
END;
$$ LANGUAGE plpgsql;

-- 7. TABLE: ORDERS
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT UNIQUE NOT NULL DEFAULT generate_order_number(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status order_status NOT NULL DEFAULT 'pending_verification',
  delivery_zone_id UUID REFERENCES public.delivery_zones(id) ON DELETE RESTRICT,

  -- Currency & Financial Breakdown
  currency TEXT NOT NULL DEFAULT 'PKR',
  subtotal_amount NUMERIC(10, 2) NOT NULL CHECK (subtotal_amount >= 0),
  shipping_fee_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (shipping_fee_amount >= 0),
  tax_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (tax_amount >= 0),
  total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),

  -- Payment Mode
  payment_method TEXT NOT NULL DEFAULT 'cod',     -- 'cod', 'bank_transfer', 'card'
  payment_status payment_status NOT NULL DEFAULT 'pending',

  -- Frozen Address Snapshots (Legal record at time of placement)
  shipping_address JSONB NOT NULL,
  billing_address JSONB NOT NULL,

  -- Logistics & Courier Tracking
  courier_name TEXT,                              -- 'TCS', 'Leopards', 'M&P', 'PostEx'
  tracking_number TEXT,
  tracking_url TEXT,

  -- Idempotency Guard (Prevents double order submissions)
  idempotency_key TEXT UNIQUE,
  placed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  customer_notes TEXT,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 8. TABLE: ORDER_ITEMS
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  variant_id UUID NOT NULL REFERENCES public.product_variants(id) ON DELETE RESTRICT,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,

  -- Historical Snapshots (Immutable against future catalog changes)
  sku TEXT NOT NULL,
  product_name TEXT NOT NULL,
  variant_name TEXT NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity INT NOT NULL CHECK (quantity > 0),
  total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. TABLE: ORDER_STATUS_HISTORY (Tamper-Proof Audit Trail)
CREATE TABLE IF NOT EXISTS public.order_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  from_status order_status,
  to_status order_status NOT NULL,
  actor_id UUID,
  actor_type TEXT NOT NULL DEFAULT 'staff' CHECK (actor_type IN ('staff', 'customer', 'system', 'courier_webhook')),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. TABLE: PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  method TEXT NOT NULL DEFAULT 'cod',
  status payment_status NOT NULL DEFAULT 'pending',
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'PKR',
  transaction_reference TEXT,
  gateway_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 11. TABLE: COD_COLLECTIONS (Courier Settlement & Reconciliation)
CREATE TABLE IF NOT EXISTS public.cod_collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  courier_name TEXT NOT NULL,                     -- e.g., 'Leopards Courier', 'TCS'
  consignment_number TEXT NOT NULL,               -- Airway Bill (AWB)
  amount_expected_pkr NUMERIC(10, 2) NOT NULL CHECK (amount_expected_pkr >= 0),
  amount_collected_pkr NUMERIC(10, 2) CHECK (amount_collected_pkr >= 0),
  courier_fee_pkr NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (courier_fee_pkr >= 0),
  net_remitted_pkr NUMERIC(10, 2) CHECK (net_remitted_pkr >= 0),
  collection_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    collection_status IN ('pending', 'collected_by_courier', 'remitted_to_bank', 'failed_rto')
  ),
  collected_at TIMESTAMPTZ,
  remitted_at TIMESTAMPTZ,
  reconciliation_reference TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_cod_collections_updated_at
  BEFORE UPDATE ON public.cod_collections
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 12. PERFORMANCE & OPERATIONAL INDEXES
CREATE INDEX IF NOT EXISTS idx_customers_email ON public.customers (email);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON public.customers (phone);
CREATE INDEX IF NOT EXISTS idx_customers_profile ON public.customers (profile_id);

CREATE INDEX IF NOT EXISTS idx_addresses_customer ON public.addresses (customer_id);

CREATE INDEX IF NOT EXISTS idx_orders_customer ON public.orders (customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (status, placed_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_number ON public.orders (order_number);
CREATE INDEX IF NOT EXISTS idx_orders_tracking ON public.orders (tracking_number);
CREATE INDEX IF NOT EXISTS idx_orders_idempotency ON public.orders (idempotency_key) WHERE idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_variant ON public.order_items (variant_id);

CREATE INDEX IF NOT EXISTS idx_order_history_order ON public.order_status_history (order_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_payments_order ON public.payments (order_id);

CREATE INDEX IF NOT EXISTS idx_cod_collections_order ON public.cod_collections (order_id);
CREATE INDEX IF NOT EXISTS idx_cod_collections_consignment ON public.cod_collections (consignment_number);
CREATE INDEX IF NOT EXISTS idx_cod_collections_status ON public.cod_collections (collection_status);


-- ====================================================================

-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 04: QUOTES & RFQ PIPELINE
-- Task: P3-04 · Parent Plan: 03-IMPLEMENTATION-PLAN.md (§7.1)
-- B2B Export Dossiers · Magic Links · Message Threads · Attachments
-- ====================================================================

-- 1. ENUMS FOR B2B QUOTATION PIPELINE
DO $$ BEGIN
  CREATE TYPE quote_status AS ENUM (
    'submitted',           -- Submitted by international buyer
    'under_review',        -- Assigned to sales estimator in Lahore/Sialkot
    'pricing_proposed',    -- Official proforma quotation generated & dispatched
    'negotiation',         -- Revisions requested by customer
    'accepted',            -- Accepted by customer, ready for production order
    'rejected',            -- Declined by customer
    'expired',             -- Quotation validity window passed (default 30 days)
    'converted_to_order'   -- Converted to manufacturing work order
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE incoterm_type AS ENUM (
    'EXW',                 -- Ex Works (Sialkot Factory)
    'FOB',                 -- Free On Board (Karachi Seaport / Lahore Airport)
    'CIF',                 -- Cost, Insurance & Freight (Destination Airport/Port)
    'DAP',                 -- Delivered At Place
    'DDP'                  -- Delivered Duty Paid
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 2. QUOTE NUMBER SEQUENCE & GENERATOR
CREATE SEQUENCE IF NOT EXISTS quote_number_seq START 1;

CREATE OR REPLACE FUNCTION generate_quote_number()
RETURNS TEXT AS $$
DECLARE
  current_year TEXT := to_char(CURRENT_DATE, 'YYYY');
  seq_num TEXT := lpad(nextval('quote_number_seq')::TEXT, 5, '0');
BEGIN
  RETURN 'WS-RFQ-' || current_year || '-' || seq_num;
END;
$$ LANGUAGE plpgsql;

-- 3. TABLE: QUOTES (Export RFQ Dossiers)
CREATE TABLE IF NOT EXISTS public.quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_number TEXT UNIQUE NOT NULL DEFAULT generate_quote_number(),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status quote_status NOT NULL DEFAULT 'submitted',

  -- Commercial & Export Terms
  target_currency TEXT NOT NULL DEFAULT 'USD',   -- 'USD', 'EUR', 'GBP'
  incoterm incoterm_type NOT NULL DEFAULT 'FOB',
  destination_country TEXT NOT NULL,             -- ISO 3166-1 alpha-2 (e.g. 'GB', 'DE', 'US')
  destination_port_city TEXT,                    -- e.g., 'Heathrow, London' or 'JFK, New York'

  -- Financial Quotation (Populated during pricing review)
  estimated_subtotal NUMERIC(12, 2) CHECK (estimated_subtotal IS NULL OR estimated_subtotal >= 0),
  freight_insurance_cost NUMERIC(12, 2) DEFAULT 0.00 CHECK (freight_insurance_cost >= 0),
  estimated_total NUMERIC(12, 2) CHECK (estimated_total IS NULL OR estimated_total >= 0),
  quoted_validity_days INT NOT NULL DEFAULT 30 CHECK (quoted_validity_days > 0),
  valid_until TIMESTAMPTZ,

  -- Magic-Link Authentication (SHA-256 hash of secure status token)
  magic_token_hash TEXT UNIQUE NOT NULL,

  -- SLA Tracking (Strict 24-hour turnaround contract)
  sla_first_response_due_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '24 hours'),
  first_responded_at TIMESTAMPTZ,
  assigned_staff_id UUID,

  -- Value-Added Manufacturing Options
  custom_packaging_required BOOLEAN NOT NULL DEFAULT false,
  private_label_marking_required BOOLEAN NOT NULL DEFAULT false,
  special_instructions TEXT,
  internal_notes TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_quotes_updated_at
  BEFORE UPDATE ON public.quotes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4. TABLE: QUOTE_ITEMS (Bill of Materials requested)
CREATE TABLE IF NOT EXISTS public.quote_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id UUID NOT NULL REFERENCES public.quotes(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,

  -- Historical Snapshots
  sku TEXT NOT NULL,
  product_name TEXT NOT NULL,
  variant_name TEXT NOT NULL,
  requested_quantity INT NOT NULL CHECK (requested_quantity > 0),

  -- Pricing proposal
  target_unit_price NUMERIC(10, 2) CHECK (target_unit_price IS NULL OR target_unit_price >= 0),
  quoted_unit_price NUMERIC(10, 2) CHECK (quoted_unit_price IS NULL OR quoted_unit_price >= 0),
  line_notes TEXT,                               -- Custom laser etching, specific finish, or tolerance
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TABLE: QUOTE_MESSAGES (Bidirectional Thread)
CREATE TABLE IF NOT EXISTS public.quote_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id UUID NOT NULL REFERENCES public.quotes(id) ON DELETE CASCADE,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('customer', 'staff', 'system')),
  sender_id UUID,                                -- Profile ID if registered
  sender_name TEXT NOT NULL,
  message_body TEXT NOT NULL,
  is_internal_note BOOLEAN NOT NULL DEFAULT false, -- If true, hidden from customer in magic link view
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. TABLE: QUOTE_ATTACHMENTS (Tender PDFs, CAD drawings, Declarations)
CREATE TABLE IF NOT EXISTS public.quote_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id UUID NOT NULL REFERENCES public.quotes(id) ON DELETE CASCADE,
  message_id UUID REFERENCES public.quote_messages(id) ON DELETE SET NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,                        -- Private Supabase storage path in 'quote-attachments'
  file_size_bytes BIGINT NOT NULL CHECK (file_size_bytes > 0),
  mime_type TEXT NOT NULL,
  uploaded_by TEXT NOT NULL CHECK (uploaded_by IN ('customer', 'staff')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. TABLE: QUOTE_STATUS_HISTORY (Lifecycle Transitions Audit Trail)
CREATE TABLE IF NOT EXISTS public.quote_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id UUID NOT NULL REFERENCES public.quotes(id) ON DELETE CASCADE,
  from_status quote_status,
  to_status quote_status NOT NULL,
  actor_id UUID,
  actor_type TEXT NOT NULL DEFAULT 'staff' CHECK (actor_type IN ('staff', 'customer', 'system')),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. PERFORMANCE & QUERY INDEXES
CREATE INDEX IF NOT EXISTS idx_quotes_customer ON public.quotes (customer_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON public.quotes (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quotes_number ON public.quotes (quote_number);
CREATE INDEX IF NOT EXISTS idx_quotes_magic_token ON public.quotes (magic_token_hash);
CREATE INDEX IF NOT EXISTS idx_quotes_assigned ON public.quotes (assigned_staff_id) WHERE assigned_staff_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_quotes_sla ON public.quotes (status, sla_first_response_due_at)
  WHERE first_responded_at IS NULL AND status = 'submitted';

CREATE INDEX IF NOT EXISTS idx_quote_items_quote ON public.quote_items (quote_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_quote_messages_quote ON public.quote_messages (quote_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_quote_attachments_quote ON public.quote_attachments (quote_id);
CREATE INDEX IF NOT EXISTS idx_quote_history_quote ON public.quote_status_history (quote_id, created_at ASC);


-- ====================================================================

-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 05: CONTENT & SYSTEM
-- Task: P3-05 · Parent Plan: 03-IMPLEMENTATION-PLAN.md (§7.1)
-- Articles · Pages · Site Blocks · Promotions · Locations · Settings ·
-- Inquiries · Transactional Email Outbox · Immutable Audit Log
-- ====================================================================

-- 1. TABLE: ARTICLES (Educational Surgical Hub & Technical Papers)
CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,                       -- e.g., 'eu-mdr-2017-745-surgical-compliance'
  title TEXT NOT NULL,
  excerpt TEXT,
  body_markdown TEXT NOT NULL,
  cover_image_url TEXT,
  author_name TEXT NOT NULL DEFAULT 'Wrangler Surgical Technical Editorial',
  category TEXT NOT NULL DEFAULT 'clinical_guides' CHECK (
    category IN ('clinical_guides', 'regulatory_compliance', 'materials_science', 'company_news')
  ),
  reading_time_minutes INT NOT NULL DEFAULT 5,
  is_published BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ,
  meta_title TEXT,
  meta_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_articles_updated_at
  BEFORE UPDATE ON public.articles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 2. TABLE: PAGES (Editorial & Legal Master Pages)
CREATE TABLE IF NOT EXISTS public.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,                       -- e.g., 'about', 'quality', 'oem', 'privacy', 'terms'
  title TEXT NOT NULL,
  body_markdown TEXT NOT NULL,
  meta_title TEXT,
  meta_description TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_pages_updated_at
  BEFORE UPDATE ON public.pages
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 3. TABLE: SITE_BLOCKS (Dynamic Content Editable Without Redeployment)
CREATE TABLE IF NOT EXISTS public.site_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,                        -- e.g., 'home_hero', 'trust_ticker', 'banner_alert'
  name TEXT NOT NULL,
  content JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_site_blocks_updated_at
  BEFORE UPDATE ON public.site_blocks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4. TABLE: PROMOTIONS (Domestic Campaigns & Volume Incentives)
CREATE TABLE IF NOT EXISTS public.promotions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,                       -- e.g., 'SIALKOT-SURG-2026'
  name TEXT NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed_pkr')),
  discount_value NUMERIC(10, 2) NOT NULL CHECK (discount_value > 0),
  min_order_amount_pkr NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (min_order_amount_pkr >= 0),
  max_discount_pkr NUMERIC(10, 2) CHECK (max_discount_pkr IS NULL OR max_discount_pkr > 0),
  valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_until TIMESTAMPTZ NOT NULL,
  usage_limit INT CHECK (usage_limit IS NULL OR usage_limit > 0),
  times_used INT NOT NULL DEFAULT 0 CHECK (times_used >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TABLE: LOCATIONS (Manufacturing Works, Corporate HQ & Export Gateways)
CREATE TABLE IF NOT EXISTS public.locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,                             -- e.g., 'Sialkot Manufacturing Works & QA Lab'
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state_province TEXT,
  country_code TEXT NOT NULL DEFAULT 'PK',
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  phone TEXT,
  email TEXT,
  is_factory BOOLEAN NOT NULL DEFAULT false,
  is_headquarters BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. TABLE: STORE_SETTINGS (Key-Value Global System Configuration)
CREATE TABLE IF NOT EXISTS public.store_settings (
  key TEXT PRIMARY KEY,                           -- e.g., 'company_details', 'quote_sla_config'
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. TABLE: INQUIRIES (General Contact & R&D Private-Label Leads)
CREATE TABLE IF NOT EXISTS public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company_name TEXT,
  country_code TEXT NOT NULL DEFAULT 'PK',
  inquiry_type TEXT NOT NULL DEFAULT 'general' CHECK (
    inquiry_type IN ('general', 'private_label_oem', 'distributor_application', 'hospital_tender', 'r_and_d_custom')
  ),
  message TEXT NOT NULL,
  attachment_url TEXT,
  turnstile_verified BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'resolved', 'spam')),
  assigned_staff_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_inquiries_updated_at
  BEFORE UPDATE ON public.inquiries
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 8. TABLE: EMAIL_OUTBOX (Guaranteed Delivery Queue with Exponential Backoff)
CREATE TABLE IF NOT EXISTS public.email_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_email TEXT NOT NULL,
  recipient_name TEXT,
  subject TEXT NOT NULL,
  template_name TEXT NOT NULL,                    -- 'quote_received', 'order_confirmed', 'status_updated'
  template_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'failed')),
  attempts INT NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  max_attempts INT NOT NULL DEFAULT 5,
  last_error TEXT,
  sent_at TIMESTAMPTZ,
  idempotency_key TEXT UNIQUE,                    -- Prevents duplicate transactional emails
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_email_outbox_updated_at
  BEFORE UPDATE ON public.email_outbox
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 9. TABLE: AUDIT_LOG (Immutable Back-Office & Security Trail)
CREATE TABLE IF NOT EXISTS public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID,
  actor_email TEXT,
  action TEXT NOT NULL,                           -- e.g., 'orders.transition', 'products.update'
  entity_type TEXT NOT NULL,                      -- e.g., 'orders', 'products', 'settings'
  entity_id TEXT NOT NULL,
  old_data JSONB,
  new_data JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. SYSTEM INDEXES
CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles (slug);
CREATE INDEX IF NOT EXISTS idx_articles_published ON public.articles (is_published, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_pages_slug ON public.pages (slug);

CREATE INDEX IF NOT EXISTS idx_promotions_code ON public.promotions (code);
CREATE INDEX IF NOT EXISTS idx_promotions_active ON public.promotions (is_active, valid_from, valid_until);

CREATE INDEX IF NOT EXISTS idx_locations_active ON public.locations (is_active, sort_order);

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON public.inquiries (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_inquiries_type ON public.inquiries (inquiry_type);

CREATE INDEX IF NOT EXISTS idx_email_outbox_queue ON public.email_outbox (status, attempts, created_at ASC)
  WHERE status IN ('pending', 'processing');
CREATE INDEX IF NOT EXISTS idx_email_outbox_idempotency ON public.email_outbox (idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_audit_log_entity ON public.audit_log (entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_log_actor ON public.audit_log (actor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_log_action ON public.audit_log (action, created_at DESC);


-- ====================================================================

-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 06: AUTH, ROLES & PERMISSIONS
-- Task: P3-06 · Parent Plan: 03-IMPLEMENTATION-PLAN.md (§7.1, §7.3)
-- RBAC Roles · Granular Permissions · Staff Members · Custom Access Token Hook
-- ====================================================================

-- 1. TABLE: ROLES
CREATE TABLE IF NOT EXISTS public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,                       -- 'owner', 'admin', 'sales', 'catalog_manager', 'content_editor', 'viewer'
  description TEXT NOT NULL,
  is_system_role BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. TABLE: ROLE_PERMISSIONS (Granular module.action strings)
CREATE TABLE IF NOT EXISTS public.role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  permission TEXT NOT NULL,                        -- e.g., 'orders.read', 'orders.write', 'catalog.publish'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_role_permission UNIQUE (role_id, permission)
);

-- 3. TABLE: STAFF_MEMBERS (Active internal personnel linked to auth.users)
CREATE TABLE IF NOT EXISTS public.staff_members (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  mfa_enforced BOOLEAN NOT NULL DEFAULT false,
  invited_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_staff_members_updated_at
  BEFORE UPDATE ON public.staff_members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 4. SEED DEFAULT ROLES & GRANULAR PERMISSIONS
INSERT INTO public.roles (name, description, is_system_role)
VALUES
  ('owner', 'Super Administrator with complete organizational, financial, and access authority', true),
  ('admin', 'Operational Administrator managing all catalog, sales, inventory, and staff operations', true),
  ('sales', 'Sales Specialist managing international export RFQs, pricing, and domestic order confirmations', true),
  ('catalog_manager', 'Catalog Manager maintaining surgical instruments, taxonomy, variants, and certifications', true),
  ('content_editor', 'Content Editor maintaining articles, marketing pages, and dynamic site blocks', true),
  ('viewer', 'Auditor with read-only access to catalogs, orders, and reporting analytics', true)
ON CONFLICT (name) DO NOTHING;

-- Seed Granular Permissions per Role
DO $$
DECLARE
  role_owner_id UUID;
  role_admin_id UUID;
  role_sales_id UUID;
  role_catalog_id UUID;
  role_content_id UUID;
  role_viewer_id UUID;
BEGIN
  SELECT id INTO role_owner_id FROM public.roles WHERE name = 'owner';
  SELECT id INTO role_admin_id FROM public.roles WHERE name = 'admin';
  SELECT id INTO role_sales_id FROM public.roles WHERE name = 'sales';
  SELECT id INTO role_catalog_id FROM public.roles WHERE name = 'catalog_manager';
  SELECT id INTO role_content_id FROM public.roles WHERE name = 'content_editor';
  SELECT id INTO role_viewer_id FROM public.roles WHERE name = 'viewer';

  -- Permissions for OWNER (All permissions)
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_owner_id, '*'),
    (role_owner_id, 'orders.read'), (role_owner_id, 'orders.write'), (role_owner_id, 'orders.transition'),
    (role_owner_id, 'quotes.read'), (role_owner_id, 'quotes.write'), (role_owner_id, 'quotes.price'), (role_owner_id, 'quotes.transition'),
    (role_owner_id, 'catalog.read'), (role_owner_id, 'catalog.write'), (role_owner_id, 'catalog.publish'),
    (role_owner_id, 'inventory.read'), (role_owner_id, 'inventory.adjust'),
    (role_owner_id, 'customers.read'), (role_owner_id, 'customers.write'),
    (role_owner_id, 'content.read'), (role_owner_id, 'content.write'),
    (role_owner_id, 'settings.read'), (role_owner_id, 'settings.write'),
    (role_owner_id, 'staff.read'), (role_owner_id, 'staff.write'),
    (role_owner_id, 'audit.read')
  ON CONFLICT (role_id, permission) DO NOTHING;

  -- Permissions for ADMIN
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_admin_id, 'orders.read'), (role_admin_id, 'orders.write'), (role_admin_id, 'orders.transition'),
    (role_admin_id, 'quotes.read'), (role_admin_id, 'quotes.write'), (role_admin_id, 'quotes.price'), (role_admin_id, 'quotes.transition'),
    (role_admin_id, 'catalog.read'), (role_admin_id, 'catalog.write'), (role_admin_id, 'catalog.publish'),
    (role_admin_id, 'inventory.read'), (role_admin_id, 'inventory.adjust'),
    (role_admin_id, 'customers.read'), (role_admin_id, 'customers.write'),
    (role_admin_id, 'content.read'), (role_admin_id, 'content.write'),
    (role_admin_id, 'settings.read'), (role_admin_id, 'staff.read'), (role_admin_id, 'staff.write'),
    (role_admin_id, 'audit.read')
  ON CONFLICT (role_id, permission) DO NOTHING;

  -- Permissions for SALES
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_sales_id, 'orders.read'), (role_sales_id, 'orders.write'), (role_sales_id, 'orders.transition'),
    (role_sales_id, 'quotes.read'), (role_sales_id, 'quotes.write'), (role_sales_id, 'quotes.price'), (role_sales_id, 'quotes.transition'),
    (role_sales_id, 'catalog.read'),
    (role_sales_id, 'inventory.read'),
    (role_sales_id, 'customers.read'), (role_sales_id, 'customers.write')
  ON CONFLICT (role_id, permission) DO NOTHING;

  -- Permissions for CATALOG MANAGER
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_catalog_id, 'catalog.read'), (role_catalog_id, 'catalog.write'), (role_catalog_id, 'catalog.publish'),
    (role_catalog_id, 'inventory.read'), (role_catalog_id, 'inventory.adjust')
  ON CONFLICT (role_id, permission) DO NOTHING;

  -- Permissions for CONTENT EDITOR
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_content_id, 'content.read'), (role_content_id, 'content.write'),
    (role_content_id, 'catalog.read')
  ON CONFLICT (role_id, permission) DO NOTHING;

  -- Permissions for VIEWER
  INSERT INTO public.role_permissions (role_id, permission)
  VALUES
    (role_viewer_id, 'catalog.read'),
    (role_viewer_id, 'orders.read'),
    (role_viewer_id, 'quotes.read'),
    (role_viewer_id, 'inventory.read'),
    (role_viewer_id, 'content.read')
  ON CONFLICT (role_id, permission) DO NOTHING;
END $$;

-- 5. SECURITY HELPER FUNCTIONS (Used in RLS Policies & Stored Procedures; Hardened SEC-09 / CWE-426)
CREATE OR REPLACE FUNCTION public.is_staff(user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
BEGIN
  IF user_id IS NULL THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.staff_members
    WHERE id = user_id AND is_active = true
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.has_permission(required_permission TEXT, user_id UUID DEFAULT auth.uid())
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public, pg_temp
AS $$
DECLARE
  staff_role_id UUID;
BEGIN
  IF user_id IS NULL THEN
    RETURN false;
  END IF;

  SELECT role_id INTO staff_role_id
  FROM public.staff_members
  WHERE id = user_id AND is_active = true;

  IF staff_role_id IS NULL THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.role_permissions
    WHERE role_id = staff_role_id
      AND (permission = '*' OR permission = required_permission)
  );
END;
$$;

-- 6. SUPABASE CUSTOM ACCESS TOKEN (JWT) HOOK (Hardened: VULN-07 / CWE-284 / CWE-426)
-- Injects app_role and permissions directly into the Supabase JWT claims
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event JSONB)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  claims JSONB;
  user_id UUID;
  staff_rec RECORD;
  permissions_list JSONB;
BEGIN
  claims := event->'claims';
  user_id := (event->>'user_id')::UUID;

  SELECT s.role_id, r.name AS role_name, s.mfa_enforced
  INTO staff_rec
  FROM public.staff_members s
  JOIN public.roles r ON r.id = s.role_id
  WHERE s.id = user_id AND s.is_active = true;

  IF FOUND THEN
    SELECT jsonb_agg(permission)
    INTO permissions_list
    FROM public.role_permissions
    WHERE role_id = staff_rec.role_id;

    claims := jsonb_set(claims, '{app_role}', to_jsonb(staff_rec.role_name));
    claims := jsonb_set(claims, '{permissions}', coalesce(permissions_list, '[]'::jsonb));
    claims := jsonb_set(claims, '{is_staff}', 'true'::jsonb);
  ELSE
    claims := jsonb_set(claims, '{app_role}', '"customer"'::jsonb);
    claims := jsonb_set(claims, '{is_staff}', 'false'::jsonb);
  END IF;

  event := jsonb_set(event, '{claims}', claims);
  RETURN event;
END;
$$;

-- Security hardening (VULN-07 / CWE-284 / CWE-269 / CWE-426):
-- Revoke execute from PUBLIC, anon, and authenticated to prevent unauthorized RPC invocation
REVOKE ALL ON FUNCTION public.custom_access_token_hook(JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.custom_access_token_hook(JSONB) FROM anon;
REVOKE ALL ON FUNCTION public.custom_access_token_hook(JSONB) FROM authenticated;

-- Restrict execution strictly to Supabase Auth Admin and service_role
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'supabase_auth_admin') THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO supabase_auth_admin;';
  END IF;
END $$;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(JSONB) TO service_role;

-- 7. OWNER BOOTSTRAP UTILITY PROCEDURE (Hardened: SEC-01 / CWE-269 / CWE-426)
CREATE OR REPLACE FUNCTION public.bootstrap_owner(owner_email TEXT, owner_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  owner_role_id UUID;
BEGIN
  -- Defensive validation: Check required parameters
  IF owner_email IS NULL OR trim(owner_email) = '' OR owner_user_id IS NULL THEN
    RAISE EXCEPTION 'Privilege escalation blocked: owner_email and owner_user_id must be provided'
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  -- Guard condition: Ensure invocation only on unseeded staff roster
  IF EXISTS (SELECT 1 FROM public.staff_members) THEN
    RAISE EXCEPTION 'Privilege escalation blocked: Staff roster is already seeded. bootstrap_owner can only be executed during initial unseeded setup.'
      USING ERRCODE = 'integrity_constraint_violation';
  END IF;

  SELECT id INTO owner_role_id FROM public.roles WHERE name = 'owner';
  IF owner_role_id IS NULL THEN
    RAISE EXCEPTION 'System role owner not found'
      USING ERRCODE = 'undefined_object';
  END IF;

  INSERT INTO public.staff_members (id, role_id, email, full_name, is_active, mfa_enforced)
  VALUES (
    owner_user_id,
    owner_role_id,
    owner_email,
    'System Owner',
    true,
    true
  )
  ON CONFLICT (id) DO UPDATE
  SET role_id = owner_role_id, is_active = true, mfa_enforced = true;
END;
$$;

-- Security hardening (SEC-01 / CWE-269):
-- Revoke execute from PUBLIC, anon, and authenticated to prevent unauthorized RPC invocation
REVOKE ALL ON FUNCTION public.bootstrap_owner(TEXT, UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.bootstrap_owner(TEXT, UUID) FROM anon;
REVOKE ALL ON FUNCTION public.bootstrap_owner(TEXT, UUID) FROM authenticated;

-- Restrict strictly to service_role (backend worker / initial setup orchestration)
GRANT EXECUTE ON FUNCTION public.bootstrap_owner(TEXT, UUID) TO service_role;

-- 8. INDEXES
CREATE INDEX IF NOT EXISTS idx_staff_members_role ON public.staff_members (role_id);
CREATE INDEX IF NOT EXISTS idx_staff_members_active ON public.staff_members (is_active);
CREATE INDEX IF NOT EXISTS idx_role_permissions_lookup ON public.role_permissions (role_id, permission);


-- ====================================================================

-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 07: RLS POLICIES & VIEWS
-- Task: P3-07 · Parent Plan: 03-IMPLEMENTATION-PLAN.md (§7.1, §7.3)
-- Strict Default Deny · Zero Anon Direct Inserts · Staff Policies · Public Views
-- ====================================================================

-- 1. ENABLE ROW LEVEL SECURITY ON EVERY TABLE (DEFAULT DENY)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_documents ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.facet_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facet_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_facet_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_certificates ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.inventory_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_zones ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cod_collections ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_status_history ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_members ENABLE ROW LEVEL SECURITY;

-- ====================================================================
-- 2. PUBLIC READ POLICIES (Active Catalog & Marketing)
-- Anyone (anon & authenticated) can browse published instruments
-- ====================================================================

-- Categories: Public read active categories, staff read all
CREATE POLICY "Public read active categories" ON public.categories
  FOR SELECT USING (is_active = true OR public.has_permission('catalog.read'));

CREATE POLICY "Staff manage categories" ON public.categories
  FOR ALL USING (public.has_permission('catalog.write'));

-- Products: Public read active products, staff read all
CREATE POLICY "Public read active products" ON public.products
  FOR SELECT USING (status = 'active' OR public.has_permission('catalog.read'));

CREATE POLICY "Staff manage products" ON public.products
  FOR ALL USING (public.has_permission('catalog.write'));

-- Product Variants: Public read active variants, staff read all
CREATE POLICY "Public read active variants" ON public.product_variants
  FOR SELECT USING (is_active = true OR public.has_permission('catalog.read'));

CREATE POLICY "Staff manage variants" ON public.product_variants
  FOR ALL USING (public.has_permission('catalog.write'));

-- Images & Documents
CREATE POLICY "Public read product images" ON public.product_images
  FOR SELECT USING (true);

CREATE POLICY "Staff manage product images" ON public.product_images
  FOR ALL USING (public.has_permission('catalog.write'));

CREATE POLICY "Public read product documents" ON public.product_documents
  FOR SELECT USING (true);

CREATE POLICY "Staff manage product documents" ON public.product_documents
  FOR ALL USING (public.has_permission('catalog.write'));

-- Facets & Values
CREATE POLICY "Public read facet types" ON public.facet_types
  FOR SELECT USING (true);

CREATE POLICY "Public read facet values" ON public.facet_values
  FOR SELECT USING (true);

CREATE POLICY "Public read product facet values" ON public.product_facet_values
  FOR SELECT USING (true);

CREATE POLICY "Staff manage facets" ON public.facet_types
  FOR ALL USING (public.has_permission('catalog.write'));

-- Certificates
CREATE POLICY "Public read active certificates" ON public.certificates
  FOR SELECT USING (is_active = true OR public.has_permission('catalog.read'));

CREATE POLICY "Public read product certificates" ON public.product_certificates
  FOR SELECT USING (true);

CREATE POLICY "Staff manage certificates" ON public.certificates
  FOR ALL USING (public.has_permission('catalog.write'));

-- Delivery Zones & Locations
CREATE POLICY "Public read delivery zones" ON public.delivery_zones
  FOR SELECT USING (is_active = true OR public.has_permission('settings.read'));

CREATE POLICY "Public read locations" ON public.locations
  FOR SELECT USING (is_active = true OR public.has_permission('settings.read'));

-- Content: Articles, Pages, Site Blocks
CREATE POLICY "Public read published articles" ON public.articles
  FOR SELECT USING (is_published = true OR public.has_permission('content.read'));

CREATE POLICY "Staff manage articles" ON public.articles
  FOR ALL USING (public.has_permission('content.write'));

CREATE POLICY "Public read published pages" ON public.pages
  FOR SELECT USING (is_published = true OR public.has_permission('content.read'));

CREATE POLICY "Staff manage pages" ON public.pages
  FOR ALL USING (public.has_permission('content.write'));

CREATE POLICY "Public read active site blocks" ON public.site_blocks
  FOR SELECT USING (is_active = true OR public.has_permission('content.read'));

CREATE POLICY "Staff manage site blocks" ON public.site_blocks
  FOR ALL USING (public.has_permission('content.write'));

CREATE POLICY "Public read active promotions" ON public.promotions
  FOR SELECT USING (is_active = true AND valid_until >= NOW());

CREATE POLICY "Staff manage promotions" ON public.promotions
  FOR ALL USING (public.has_permission('settings.write'));

-- ====================================================================
-- 3. INVENTORY SECURITY (ZERO ANON READ)
-- Only staff with inventory.read can view warehouse stock
-- ====================================================================

CREATE POLICY "Staff read inventory levels" ON public.inventory_levels
  FOR SELECT USING (public.has_permission('inventory.read'));

CREATE POLICY "Staff adjust inventory levels" ON public.inventory_levels
  FOR ALL USING (public.has_permission('inventory.adjust'));

CREATE POLICY "Staff read inventory movements" ON public.inventory_movements
  FOR SELECT USING (public.has_permission('inventory.read'));

-- ====================================================================
-- 4. PROFILES & CUSTOMERS (CUSTOMER-OWN ISOLATION)
-- Customers can only access their own user data
-- ====================================================================

CREATE POLICY "Users read own profile" ON public.profiles
  FOR SELECT USING (id = auth.uid() OR public.has_permission('staff.read'));

CREATE POLICY "Users insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (id = auth.uid());

CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY "Customers read own record" ON public.customers
  FOR SELECT USING (profile_id = auth.uid() OR public.has_permission('customers.read'));

CREATE POLICY "Customers insert own record" ON public.customers
  FOR INSERT WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Customers update own record" ON public.customers
  FOR UPDATE USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Staff manage customers" ON public.customers
  FOR ALL USING (public.has_permission('customers.write'));

CREATE POLICY "Customers manage own addresses" ON public.addresses
  FOR ALL USING (
    customer_id IN (SELECT id FROM public.customers WHERE profile_id = auth.uid())
    OR public.has_permission('customers.write')
  );

-- ====================================================================
-- 5. ORDERS & COMMERCE (NO ANON DIRECT INSERTS)
-- Writes MUST go through server functions or authenticated checkout
-- ====================================================================

CREATE POLICY "Customers view own orders" ON public.orders
  FOR SELECT USING (
    profile_id = auth.uid()
    OR customer_id IN (SELECT id FROM public.customers WHERE profile_id = auth.uid())
    OR public.has_permission('orders.read')
  );

CREATE POLICY "Staff manage orders" ON public.orders
  FOR UPDATE USING (public.has_permission('orders.write'));

CREATE POLICY "Customers view own order items" ON public.order_items
  FOR SELECT USING (
    order_id IN (SELECT id FROM public.orders WHERE profile_id = auth.uid())
    OR public.has_permission('orders.read')
  );

CREATE POLICY "Staff read order history" ON public.order_status_history
  FOR SELECT USING (public.has_permission('orders.read'));

CREATE POLICY "Staff read payments" ON public.payments
  FOR SELECT USING (public.has_permission('orders.read'));

CREATE POLICY "Staff manage COD collections" ON public.cod_collections
  FOR ALL USING (public.has_permission('orders.write'));

-- ====================================================================
-- 6. QUOTES & RFQ DOSSIERS
-- Customers read their own quotes; Staff manage quotes
-- ====================================================================

CREATE POLICY "Customers view own quotes" ON public.quotes
  FOR SELECT USING (
    profile_id = auth.uid()
    OR customer_id IN (SELECT id FROM public.customers WHERE profile_id = auth.uid())
    OR public.has_permission('quotes.read')
  );

CREATE POLICY "Staff manage quotes" ON public.quotes
  FOR ALL USING (public.has_permission('quotes.write'));

CREATE POLICY "Customers view own quote items" ON public.quote_items
  FOR SELECT USING (
    quote_id IN (SELECT id FROM public.quotes WHERE profile_id = auth.uid())
    OR public.has_permission('quotes.read')
  );

CREATE POLICY "Staff manage quote items" ON public.quote_items
  FOR ALL USING (public.has_permission('quotes.write'));

CREATE POLICY "Message thread read policy" ON public.quote_messages
  FOR SELECT USING (
    (quote_id IN (SELECT id FROM public.quotes WHERE profile_id = auth.uid()) AND is_internal_note = false)
    OR public.has_permission('quotes.read')
  );

CREATE POLICY "Staff read internal notes" ON public.quote_messages
  FOR ALL USING (public.has_permission('quotes.write'));

CREATE POLICY "Quote attachments read policy" ON public.quote_attachments
  FOR SELECT USING (
    quote_id IN (SELECT id FROM public.quotes WHERE profile_id = auth.uid())
    OR public.has_permission('quotes.read')
  );

-- ====================================================================
-- 7. SYSTEM, AUDIT & STAFF ACCESS
-- Only authorized personnel can inspect settings or audit logs
-- ====================================================================

CREATE POLICY "Staff read settings" ON public.store_settings
  FOR SELECT USING (public.has_permission('settings.read'));

CREATE POLICY "Staff manage settings" ON public.store_settings
  FOR ALL USING (public.has_permission('settings.write'));

CREATE POLICY "Staff read inquiries" ON public.inquiries
  FOR SELECT USING (public.has_permission('customers.read'));

CREATE POLICY "Staff manage inquiries" ON public.inquiries
  FOR ALL USING (public.has_permission('customers.write'));

CREATE POLICY "Staff read email outbox" ON public.email_outbox
  FOR SELECT USING (public.has_permission('settings.read'));

CREATE POLICY "Staff read audit log" ON public.audit_log
  FOR SELECT USING (public.has_permission('audit.read'));

CREATE POLICY "Staff read roles" ON public.roles
  FOR SELECT USING (public.is_staff());

CREATE POLICY "Staff read permissions" ON public.role_permissions
  FOR SELECT USING (public.is_staff());

CREATE POLICY "Staff read staff members" ON public.staff_members
  FOR SELECT USING (public.has_permission('staff.read'));

CREATE POLICY "Super admin manage staff" ON public.staff_members
  FOR ALL USING (public.has_permission('staff.write'));

-- ====================================================================
-- 8. PUBLIC OPTIMIZED VIEWS
-- High-performance views for client catalog and magic-link lookup
-- ====================================================================

-- Master Catalog View with Joined Primary Category and Variant Count
CREATE OR REPLACE VIEW public.v_catalog_products AS
SELECT
  p.id,
  p.sku,
  p.slug,
  p.name,
  p.status,
  p.description,
  p.clinical_grade,
  p.reusable_or_single,
  p.mdr_class,
  p.material_grade,
  p.finish_type,
  c.id AS category_id,
  c.name AS category_name,
  c.slug AS category_slug,
  c.specialty AS specialty_name,
  (
    SELECT url FROM public.product_images img
    WHERE img.product_id = p.id
    ORDER BY img.is_primary DESC, img.sort_order ASC
    LIMIT 1
  ) AS primary_image_url,
  (
    SELECT count(*)::INT FROM public.product_variants v
    WHERE v.product_id = p.id AND v.is_active = true
  ) AS active_variants_count,
  (
    SELECT min(v.base_price_pkr) FROM public.product_variants v
    WHERE v.product_id = p.id AND v.is_active = true AND v.is_cod_eligible = true
  ) AS min_price_pkr,
  (
    SELECT min(v.base_price_usd) FROM public.product_variants v
    WHERE v.product_id = p.id AND v.is_active = true AND v.is_export_eligible = true
  ) AS min_price_usd
FROM public.products p
JOIN public.categories c ON c.id = p.primary_category_id
WHERE p.status = 'active';

-- Magic Link Public Quote DTO View (Excludes internal notes & sensitive staff data)
-- Hardened with security_invoker = true to enforce RLS and stripped magic_token_hash (SEC-06 / CWE-200)
CREATE OR REPLACE VIEW public.v_quote_magic_status
WITH (security_invoker = true) AS
SELECT
  q.quote_number,
  q.status,
  q.target_currency,
  q.incoterm,
  q.destination_country,
  q.estimated_subtotal,
  q.freight_insurance_cost,
  q.estimated_total,
  q.valid_until,
  q.created_at,
  q.updated_at
FROM public.quotes q;


-- ====================================================================

-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 08: STORAGE BUCKETS & POLICIES
-- Task: P3-08 · Parent Plan: 03-IMPLEMENTATION-PLAN.md (§7.4)
-- Public Product Media · Public Regulatory Documents · Private Quote Dossiers
-- ====================================================================

-- 1. CREATE STORAGE BUCKETS IN STORAGE SCHEMA
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'product-media',
    'product-media',
    true,
    10485760, -- 10 MB limit
    ARRAY['image/webp', 'image/avif', 'image/jpeg', 'image/png', 'image/svg+xml']
  ),
  (
    'documents',
    'documents',
    true,
    26214400, -- 25 MB limit
    ARRAY['application/pdf']
  ),
  (
    'quote-attachments',
    'quote-attachments',
    false, -- Strictly Private
    52428800, -- 50 MB limit
    ARRAY[
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/webp',
      'application/zip',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ]
  ),
  (
    'avatars',
    'avatars',
    true,
    2097152, -- 2 MB limit
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ====================================================================
-- 2. STORAGE RLS POLICIES ON storage.objects
-- ====================================================================

-- A. PRODUCT-MEDIA (Public read, Staff manage)
CREATE POLICY "Public read product media" ON storage.objects
  FOR SELECT USING (bucket_id = 'product-media');

CREATE POLICY "Staff insert product media" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'product-media'
    AND public.has_permission('catalog.write')
  );

CREATE POLICY "Staff update product media" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'product-media'
    AND public.has_permission('catalog.write')
  );

CREATE POLICY "Staff delete product media" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'product-media'
    AND public.has_permission('catalog.write')
  );

-- B. DOCUMENTS (Public read, Staff manage)
CREATE POLICY "Public read documents" ON storage.objects
  FOR SELECT USING (bucket_id = 'documents');

CREATE POLICY "Staff insert documents" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'documents'
    AND public.has_permission('catalog.write')
  );

CREATE POLICY "Staff update documents" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'documents'
    AND public.has_permission('catalog.write')
  );

CREATE POLICY "Staff delete documents" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'documents'
    AND public.has_permission('catalog.write')
  );

-- C. QUOTE-ATTACHMENTS (Private: accessible only to Quote owner or Staff)
-- In addition to signed URLs generated on the server, authenticated sessions can read own files:
CREATE POLICY "Quote owner or staff read attachments" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'quote-attachments'
    AND (
      public.has_permission('quotes.read')
      OR (
        -- Extract quote_id from storage path: quotes/{quote_id}/filename
        (storage.foldername(name))[2]::UUID IN (
          SELECT id FROM public.quotes WHERE profile_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Quote owner or staff upload attachments" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'quote-attachments'
    AND (
      public.has_permission('quotes.write')
      OR (
        (storage.foldername(name))[2]::UUID IN (
          SELECT id FROM public.quotes WHERE profile_id = auth.uid()
        )
      )
    )
  );

-- D. AVATARS (Public read, User manage own folder)
CREATE POLICY "Public read avatars" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users upload own avatar" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY "Users update own avatar" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY "Users delete own avatar" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );


-- ====================================================================

-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 09: BUSINESS FUNCTIONS (RPC)
-- Task: P3-10 · Specification: 03-IMPLEMENTATION-PLAN.md (§7.2)
-- High-Performance Search · Atomic COD Checkout · B2B Quote Submission ·
-- Order & Quote State Transitions · Double-Entry Stock Adjustment
-- ====================================================================

-- --------------------------------------------------------------------
-- 1. FUNCTION: CATALOG_SEARCH (Hardened: SEC-09 / CWE-426)
-- Returns paginated catalog items + total count + disjunctive facet counts
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.catalog_search(params JSONB DEFAULT '{}'::jsonb)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_query TEXT := NULLIF(trim(params->>'query'), '');
  v_category_slug TEXT := NULLIF(trim(params->>'category_slug'), '');
  v_sort TEXT := COALESCE(params->>'sort', 'popular');
  v_page INT := GREATEST(COALESCE((params->>'page')::INT, 1), 1);
  v_per_page INT := LEAST(GREATEST(COALESCE((params->>'per_page')::INT, 24), 1), 100);
  v_offset INT := (v_page - 1) * v_per_page;
  v_facets JSONB := COALESCE(params->'facets', '{}'::jsonb);

  v_total_count INT := 0;
  v_items JSONB := '[]'::jsonb;
  v_facet_counts JSONB := '{}'::jsonb;
  v_category_id UUID;
BEGIN
  -- Resolve category ID if category_slug is supplied
  IF v_category_slug IS NOT NULL THEN
    SELECT id INTO v_category_id FROM public.categories WHERE slug = v_category_slug AND is_active = true;
  END IF;

  -- 1. Base Query Filtered Product IDs
  WITH filtered_products AS (
    SELECT p.id, p.name, p.sku, p.slug, p.status, p.clinical_grade, p.primary_category_id, p.created_at
    FROM public.products p
    WHERE p.status = 'active'
      AND (
        v_query IS NULL
        OR p.search_vector @@ websearch_to_tsquery('english', v_query)
        OR p.name ILIKE ('%' || v_query || '%')
        OR p.sku ILIKE ('%' || v_query || '%')
      )
      AND (
        v_category_id IS NULL
        OR p.primary_category_id = v_category_id
      )
      -- Apply facet filters if specified
      AND (
        jsonb_typeof(v_facets) != 'object' OR v_facets = '{}'::jsonb OR (
          NOT EXISTS (
            SELECT 1
            FROM jsonb_each(v_facets) AS f(facet_slug, facet_values)
            WHERE jsonb_array_length(f.facet_values) > 0
              AND NOT EXISTS (
                SELECT 1
                FROM public.product_facet_values pfv
                JOIN public.facet_values fv ON fv.id = pfv.facet_value_id
                JOIN public.facet_types ft ON ft.id = fv.facet_type_id
                WHERE pfv.product_id = p.id
                  AND ft.slug = f.facet_slug
                  AND fv.slug IN (SELECT jsonb_array_elements_text(f.facet_values))
              )
          )
        )
      )
  ),
  counted AS (
    SELECT count(*)::INT AS total FROM filtered_products
  ),
  sorted_paginated AS (
    SELECT
      p.id,
      p.sku,
      p.slug,
      p.name,
      p.clinical_grade,
      c.id AS category_id,
      c.name AS category_name,
      c.slug AS category_slug,
      c.specialty AS specialty_name,
      (
        SELECT img.url FROM public.product_images img
        WHERE img.product_id = p.id
        ORDER BY img.is_primary DESC, img.sort_order ASC
        LIMIT 1
      ) AS primary_image_url,
      (
        SELECT count(*)::INT FROM public.product_variants v
        WHERE v.product_id = p.id AND v.is_active = true
      ) AS active_variants_count,
      (
        SELECT min(v.base_price_pkr) FROM public.product_variants v
        WHERE v.product_id = p.id AND v.is_active = true AND v.is_cod_eligible = true
      ) AS min_price_pkr,
      (
        SELECT min(v.base_price_usd) FROM public.product_variants v
        WHERE v.product_id = p.id AND v.is_active = true AND v.is_export_eligible = true
      ) AS min_price_usd
    FROM filtered_products p
    JOIN public.categories c ON c.id = p.primary_category_id
    ORDER BY
      CASE WHEN v_sort = 'newest' THEN p.created_at END DESC,
      CASE WHEN v_sort = 'sku_asc' THEN p.sku END ASC,
      p.name ASC
    OFFSET v_offset
    LIMIT v_per_page
  )
  SELECT
    COALESCE((SELECT total FROM counted), 0),
    COALESCE(jsonb_agg(to_jsonb(sp)), '[]'::jsonb)
  INTO v_total_count, v_items
  FROM sorted_paginated sp;

  -- 2. Disjunctive Facet Counts Calculation
  -- Aggregate counts of active facet options across matching products
  WITH product_facets AS (
    SELECT
      ft.slug AS facet_type_slug,
      fv.slug AS facet_val_slug,
      count(DISTINCT pfv.product_id)::INT AS facet_count
    FROM public.product_facet_values pfv
    JOIN public.facet_values fv ON fv.id = pfv.facet_value_id
    JOIN public.facet_types ft ON ft.id = fv.facet_type_id
    JOIN public.products p ON p.id = pfv.product_id
    WHERE p.status = 'active'
      AND (v_category_id IS NULL OR p.primary_category_id = v_category_id)
    GROUP BY ft.slug, fv.slug
  ),
  grouped_facets AS (
    SELECT
      facet_type_slug,
      jsonb_object_agg(facet_val_slug, facet_count) AS counts
    FROM product_facets
    GROUP BY facet_type_slug
  )
  SELECT COALESCE(jsonb_object_agg(facet_type_slug, counts), '{}'::jsonb)
  INTO v_facet_counts
  FROM grouped_facets;

  RETURN jsonb_build_object(
    'items', v_items,
    'total_count', v_total_count,
    'page', v_page,
    'per_page', v_per_page,
    'total_pages', CEIL(v_total_count::NUMERIC / GREATEST(v_per_page, 1))::INT,
    'facet_counts', v_facet_counts
  );
END;
$$;


-- --------------------------------------------------------------------
-- 2. FUNCTION: PLACE_COD_ORDER (Hardened: SEC-08 / SEC-09 / CWE-306 & CWE-426)
-- Atomic domestic Cash-on-Delivery checkout with server-side pricing & stock lock
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.place_cod_order(
  payload JSONB,
  idem_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_existing_order RECORD;
  v_customer_id UUID;
  v_profile_id UUID;
  v_zone_id UUID;
  v_zone RECORD;

  v_order_id UUID;
  v_order_number TEXT;
  v_item JSONB;
  v_variant_id UUID;
  v_req_qty INT;
  v_variant RECORD;
  v_inv RECORD;

  v_subtotal NUMERIC(10, 2) := 0.00;
  v_shipping_fee NUMERIC(10, 2) := 0.00;
  v_tax NUMERIC(10, 2) := 0.00;
  v_total NUMERIC(10, 2) := 0.00;

  v_items_array JSONB := payload->'items';
  v_shipping_addr JSONB := payload->'shipping_address';
  v_billing_addr JSONB := COALESCE(payload->'billing_address', payload->'shipping_address');
  v_guest_info JSONB := payload->'guest_info';
  v_notes TEXT := payload->>'customer_notes';
BEGIN
  -- 1. Idempotency Guard: return existing order if key was already submitted
  IF idem_key IS NOT NULL THEN
    SELECT id, order_number, total_amount, currency INTO v_existing_order
    FROM public.orders
    WHERE idempotency_key = idem_key;

    IF FOUND THEN
      RETURN jsonb_build_object(
        'success', true,
        'order_id', v_existing_order.id,
        'order_number', v_existing_order.order_number,
        'total_amount', v_existing_order.total_amount,
        'currency', v_existing_order.currency,
        'is_duplicate', true
      );
    END IF;
  END IF;

  -- 2. Validate Items Array
  IF v_items_array IS NULL OR jsonb_array_length(v_items_array) = 0 THEN
    RAISE EXCEPTION 'Order must contain at least one item' USING ERRCODE = 'P0001';
  END IF;

  -- 3. Resolve Delivery Zone
  IF payload->>'delivery_zone_id' IS NOT NULL THEN
    SELECT * INTO v_zone FROM public.delivery_zones WHERE id = (payload->>'delivery_zone_id')::UUID;
  ELSIF payload->>'delivery_zone_code' IS NOT NULL THEN
    SELECT * INTO v_zone FROM public.delivery_zones WHERE code = payload->>'delivery_zone_code';
  ELSE
    SELECT * INTO v_zone FROM public.delivery_zones WHERE is_active = true LIMIT 1;
  END IF;

  IF v_zone IS NULL OR v_zone.is_active = false THEN
    RAISE EXCEPTION 'Invalid or inactive delivery zone' USING ERRCODE = 'P0002';
  END IF;

  IF v_zone.is_cod_enabled = false THEN
    RAISE EXCEPTION 'Cash-on-Delivery is unavailable in the selected delivery zone' USING ERRCODE = 'P0003';
  END IF;

  v_zone_id := v_zone.id;

  -- 4. Customer Resolution (Existing or Guest Customer Entity)
  IF payload->>'customer_id' IS NOT NULL THEN
    v_customer_id := (payload->>'customer_id')::UUID;
    SELECT profile_id INTO v_profile_id FROM public.customers WHERE id = v_customer_id;

    IF v_profile_id IS NULL AND NOT FOUND THEN
      RAISE EXCEPTION 'Customer entity % not found', v_customer_id USING ERRCODE = 'P0002';
    END IF;

    -- BOLA / IDOR Authorization Guard (AUDIT-06 / CWE-639):
    -- Only service_role, postgres superuser, authorized staff ('orders.write'), or the customer owning this profile may bind this customer_id
    IF NOT (
      COALESCE(current_setting('request.jwt.claim.role', true), '') = 'service_role'
      OR current_user = 'postgres'
      OR (auth.uid() IS NOT NULL AND public.has_permission('orders.write', auth.uid()))
      OR (auth.uid() IS NOT NULL AND v_profile_id = auth.uid())
    ) THEN
      RAISE EXCEPTION 'Access denied: caller cannot place orders on behalf of customer %', v_customer_id
        USING ERRCODE = '42501';
    END IF;
  ELSIF auth.uid() IS NOT NULL THEN
    v_profile_id := auth.uid();
    SELECT id INTO v_customer_id FROM public.customers WHERE profile_id = v_profile_id LIMIT 1;
    IF v_customer_id IS NULL THEN
      INSERT INTO public.customers (
        profile_id,
        email,
        full_name,
        phone,
        company_name,
        country_code,
        segment
      )
      VALUES (
        v_profile_id,
        COALESCE(
          NULLIF(trim(v_guest_info->>'email'), ''),
          (SELECT email FROM public.profiles WHERE id = v_profile_id),
          (SELECT email FROM auth.users WHERE id = v_profile_id),
          'authenticated.customer@wranglersurgical.com'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'full_name'), ''),
          NULLIF(trim(v_shipping_addr->>'recipient_name'), ''),
          (SELECT full_name FROM public.profiles WHERE id = v_profile_id),
          'Institutional Practitioner'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'phone'), ''),
          NULLIF(trim(v_shipping_addr->>'phone'), ''),
          (SELECT phone FROM public.profiles WHERE id = v_profile_id),
          'Unspecified Phone'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'company_name'), ''),
          (SELECT company_name FROM public.profiles WHERE id = v_profile_id),
          'Independent Clinic'
        ),
        COALESCE(NULLIF(trim(v_shipping_addr->>'country_code'), ''), 'PK'),
        CASE
          WHEN NULLIF(trim(v_guest_info->>'company_name'), '') IS NOT NULL THEN 'hospital_institution'::customer_segment
          ELSE 'domestic_retail'::customer_segment
        END
      )
      RETURNING id INTO v_customer_id;
    END IF;
  ELSE
    -- Anonymous guest checkout customer creation
    INSERT INTO public.customers (
      profile_id,
      email,
      full_name,
      phone,
      company_name,
      country_code,
      segment,
      notes
    )
    VALUES (
      NULL,
      COALESCE(
        NULLIF(trim(v_guest_info->>'email'), ''),
        'guest.cod@wranglersurgical.com'
      ),
      COALESCE(
        NULLIF(trim(v_guest_info->>'full_name'), ''),
        NULLIF(trim(v_shipping_addr->>'recipient_name'), ''),
        'Guest Buyer'
      ),
      COALESCE(
        NULLIF(trim(v_guest_info->>'phone'), ''),
        NULLIF(trim(v_shipping_addr->>'phone'), ''),
        'Unspecified Phone'
      ),
      NULLIF(trim(COALESCE(v_guest_info->>'company_name', v_shipping_addr->>'company_name')), ''),
      COALESCE(NULLIF(trim(v_shipping_addr->>'country_code'), ''), 'PK'),
      'domestic_retail'::customer_segment,
      COALESCE(v_notes, 'Guest COD Order')
    )
    RETURNING id INTO v_customer_id;
  END IF;

  -- 5. Lock Inventory & Calculate Pricing
  -- We pre-validate all items before inserting order
  FOR v_item IN SELECT * FROM jsonb_array_elements(v_items_array)
  LOOP
    v_variant_id := (v_item->>'variant_id')::UUID;
    v_req_qty := GREATEST((v_item->>'quantity')::INT, 1);

    -- Fetch and lock variant
    SELECT v.*, p.name AS prod_name, p.status AS prod_status
    INTO v_variant
    FROM public.product_variants v
    JOIN public.products p ON p.id = v.product_id
    WHERE v.id = v_variant_id;

    IF v_variant IS NULL OR v_variant.is_active = false OR v_variant.prod_status != 'active' THEN
      RAISE EXCEPTION 'Product variant % is not active or does not exist', v_variant_id USING ERRCODE = 'P0004';
    END IF;

    IF v_variant.is_cod_eligible = false THEN
      RAISE EXCEPTION 'Item % is restricted to institutional export quote only (not COD eligible)', v_variant.sku USING ERRCODE = 'P0005';
    END IF;

    IF v_variant.base_price_pkr IS NULL OR v_variant.base_price_pkr <= 0 THEN
      RAISE EXCEPTION 'Pricing not configured for item %', v_variant.sku USING ERRCODE = 'P0006';
    END IF;

    -- Lock warehouse inventory level row
    SELECT * INTO v_inv
    FROM public.inventory_levels
    WHERE variant_id = v_variant_id
    ORDER BY (on_hand_quantity - allocated_quantity) DESC
    LIMIT 1
    FOR UPDATE;

    IF v_inv IS NOT NULL AND (v_inv.on_hand_quantity - v_inv.allocated_quantity) < v_req_qty THEN
      RAISE EXCEPTION 'Insufficient stock for SKU % (Requested: %, Available: %)',
        v_variant.sku, v_req_qty, (v_inv.on_hand_quantity - v_inv.allocated_quantity)
        USING ERRCODE = 'P0007';
    END IF;

    v_subtotal := v_subtotal + (v_variant.base_price_pkr * v_req_qty);
  END LOOP;

  -- Shipping Fee Calculation
  IF v_subtotal >= v_zone.free_shipping_threshold_pkr THEN
    v_shipping_fee := 0.00;
  ELSE
    v_shipping_fee := v_zone.base_shipping_fee_pkr;
  END IF;

  v_total := v_subtotal + v_shipping_fee + v_tax;
  v_order_number := public.generate_order_number();

  -- 6. Insert Order Header
  INSERT INTO public.orders (
    order_number,
    customer_id,
    profile_id,
    delivery_zone_id,
    currency,
    subtotal_amount,
    shipping_fee_amount,
    tax_amount,
    total_amount,
    payment_method,
    payment_status,
    shipping_address,
    billing_address,
    idempotency_key,
    customer_notes
  ) VALUES (
    v_order_number,
    v_customer_id,
    v_profile_id,
    v_zone_id,
    'PKR',
    v_subtotal,
    v_shipping_fee,
    v_tax,
    v_total,
    'cod',
    'pending',
    v_shipping_addr,
    v_billing_addr,
    idem_key,
    v_notes
  )
  RETURNING id INTO v_order_id;

  -- 7. Insert Order Line Items & Allocate Stock
  FOR v_item IN SELECT * FROM jsonb_array_elements(v_items_array)
  LOOP
    v_variant_id := (v_item->>'variant_id')::UUID;
    v_req_qty := GREATEST((v_item->>'quantity')::INT, 1);

    SELECT v.*, p.name AS prod_name
    INTO v_variant
    FROM public.product_variants v
    JOIN public.products p ON p.id = v.product_id
    WHERE v.id = v_variant_id;

    INSERT INTO public.order_items (
      order_id,
      variant_id,
      product_id,
      sku,
      product_name,
      variant_name,
      unit_price,
      quantity,
      total_price
    ) VALUES (
      v_order_id,
      v_variant_id,
      v_variant.product_id,
      v_variant.sku,
      v_variant.prod_name,
      v_variant.name,
      v_variant.base_price_pkr,
      v_req_qty,
      (v_variant.base_price_pkr * v_req_qty)
    );

    -- Lock warehouse inventory level row for allocation (AUDIT-07)
    SELECT * INTO v_inv
    FROM public.inventory_levels
    WHERE variant_id = v_variant_id
    ORDER BY (on_hand_quantity - allocated_quantity) DESC
    LIMIT 1
    FOR UPDATE;

    IF v_inv IS NOT NULL THEN
      -- Reserve allocated inventory strictly on the locked warehouse record (AUDIT-07)
      UPDATE public.inventory_levels
      SET allocated_quantity = allocated_quantity + v_req_qty
      WHERE id = v_inv.id;

      -- Record immutable reservation movement for the exact warehouse location (AUDIT-07)
      INSERT INTO public.inventory_movements (
        variant_id,
        location_code,
        delta,
        reason,
        reference_id,
        actor_id,
        notes
      ) VALUES (
        v_variant_id,
        v_inv.location_code,
        0,
        'order_reservation',
        v_order_number,
        v_profile_id,
        'Reserved ' || v_req_qty || ' units at ' || v_inv.location_code || ' for order ' || v_order_number
      );
    END IF;
  END LOOP;

  -- 8. Record Order Initial Status History
  INSERT INTO public.order_status_history (
    order_id,
    from_status,
    to_status,
    actor_type,
    comment
  ) VALUES (
    v_order_id,
    NULL,
    'pending_verification',
    'customer',
    'Order placed via Cash-on-Delivery checkout'
  );

  -- 9. Insert Initial Payment Record
  INSERT INTO public.payments (
    order_id,
    method,
    status,
    amount,
    currency,
    idempotency_key
  ) VALUES (
    v_order_id,
    'cod',
    'pending',
    v_total,
    'PKR',
    COALESCE(idem_key, v_order_number)
  );

  -- 10. Enqueue Order Confirmation Email
  IF v_guest_info->>'email' IS NOT NULL THEN
    INSERT INTO public.email_outbox (
      recipient_email,
      recipient_name,
      subject,
      template_name,
      template_data,
      idempotency_key
    ) VALUES (
      v_guest_info->>'email',
      v_guest_info->>'full_name',
      'Order Confirmation — ' || v_order_number,
      'order_confirmed',
      jsonb_build_object(
        'order_number', v_order_number,
        'total_amount', v_total,
        'currency', 'PKR',
        'items_count', jsonb_array_length(v_items_array)
      ),
      'email-order-' || v_order_number
    );
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal_amount', v_subtotal,
    'shipping_fee_amount', v_shipping_fee,
    'total_amount', v_total,
    'currency', 'PKR'
  );
END;
$$;


-- --------------------------------------------------------------------
-- 3. FUNCTION: SUBMIT_QUOTE (Hardened: SEC-08 / SEC-09 / CWE-306 & CWE-426)
-- Creates B2B export RFQ dossier with SHA-256 magic token generation
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_quote(payload JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_quote_id UUID;
  v_quote_number TEXT;
  v_raw_token TEXT;
  v_token_hash TEXT;

  v_customer_id UUID;
  v_profile_id UUID;
  v_guest_info JSONB := payload->'guest_info';
  v_items JSONB := payload->'items';
  v_item JSONB;
  v_idx INT := 0;

  v_target_currency TEXT := COALESCE(payload->>'target_currency', 'USD');
  v_incoterm incoterm_type := COALESCE((payload->>'incoterm')::incoterm_type, 'FOB');
  v_dest_country TEXT := COALESCE(payload->>'destination_country', 'US');
  v_dest_port TEXT := payload->>'destination_port_city';
  v_instructions TEXT := payload->>'special_instructions';
BEGIN
  -- 1. Validate Items Array
  IF v_items IS NULL OR jsonb_array_length(v_items) = 0 THEN
    RAISE EXCEPTION 'Quote dossier must contain at least one instrument specification' USING ERRCODE = 'P0010';
  END IF;

  -- 2. Customer Resolution
  IF payload->>'customer_id' IS NOT NULL THEN
    v_customer_id := (payload->>'customer_id')::UUID;
    SELECT profile_id INTO v_profile_id FROM public.customers WHERE id = v_customer_id;

    IF v_profile_id IS NULL AND NOT FOUND THEN
      RAISE EXCEPTION 'Customer entity % not found', v_customer_id USING ERRCODE = 'P0002';
    END IF;

    -- BOLA / IDOR Authorization Guard (AUDIT-06 / CWE-639):
    -- Only service_role, postgres superuser, authorized staff ('quotes.write'), or the customer owning this profile may bind this customer_id
    IF NOT (
      COALESCE(current_setting('request.jwt.claim.role', true), '') = 'service_role'
      OR current_user = 'postgres'
      OR (auth.uid() IS NOT NULL AND public.has_permission('quotes.write', auth.uid()))
      OR (auth.uid() IS NOT NULL AND v_profile_id = auth.uid())
    ) THEN
      RAISE EXCEPTION 'Access denied: caller cannot submit quotes on behalf of customer %', v_customer_id
        USING ERRCODE = '42501';
    END IF;
  ELSIF auth.uid() IS NOT NULL THEN
    v_profile_id := auth.uid();
    SELECT id INTO v_customer_id FROM public.customers WHERE profile_id = v_profile_id LIMIT 1;
    IF v_customer_id IS NULL THEN
      INSERT INTO public.customers (
        profile_id,
        email,
        full_name,
        phone,
        company_name,
        country_code,
        segment
      )
      VALUES (
        v_profile_id,
        COALESCE(
          NULLIF(trim(v_guest_info->>'email'), ''),
          (SELECT email FROM public.profiles WHERE id = v_profile_id),
          (SELECT email FROM auth.users WHERE id = v_profile_id),
          'authenticated.rfq@wranglersurgical.com'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'full_name'), ''),
          (SELECT full_name FROM public.profiles WHERE id = v_profile_id),
          'Institutional Procurement Officer'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'phone'), ''),
          (SELECT phone FROM public.profiles WHERE id = v_profile_id),
          'Unspecified Phone'
        ),
        COALESCE(
          NULLIF(trim(v_guest_info->>'company_name'), ''),
          (SELECT company_name FROM public.profiles WHERE id = v_profile_id),
          'International Healthcare Facility'
        ),
        COALESCE(NULLIF(trim(v_dest_country), ''), 'US'),
        'hospital_institution'::customer_segment
      )
      RETURNING id INTO v_customer_id;
    END IF;
  ELSE
    -- Anonymous guest RFQ customer creation
    INSERT INTO public.customers (
      profile_id,
      email,
      full_name,
      phone,
      company_name,
      country_code,
      segment,
      notes
    )
    VALUES (
      NULL,
      COALESCE(
        NULLIF(trim(v_guest_info->>'email'), ''),
        'guest.rfq@wranglersurgical.com'
      ),
      COALESCE(
        NULLIF(trim(v_guest_info->>'full_name'), ''),
        'International Procurer'
      ),
      COALESCE(
        NULLIF(trim(v_guest_info->>'phone'), ''),
        'Unspecified Phone'
      ),
      NULLIF(trim(COALESCE(v_guest_info->>'company_name', v_guest_info->>'full_name')), ''),
      COALESCE(NULLIF(trim(v_dest_country), ''), 'US'),
      'export_distributor'::customer_segment,
      COALESCE(v_instructions, 'Direct RFQ Dossier')
    )
    RETURNING id INTO v_customer_id;
  END IF;

  -- 3. Cryptographic Magic Token Generation
  -- 32 bytes raw entropy encoded to hex (64 hex characters)
  v_raw_token := encode(gen_random_bytes(32), 'hex');
  v_token_hash := encode(digest(v_raw_token, 'sha256'), 'hex');
  v_quote_number := public.generate_quote_number();

  -- 4. Insert Quote Header
  INSERT INTO public.quotes (
    quote_number,
    customer_id,
    profile_id,
    status,
    target_currency,
    incoterm,
    destination_country,
    destination_port_city,
    magic_token_hash,
    special_instructions
  ) VALUES (
    v_quote_number,
    v_customer_id,
    v_profile_id,
    'submitted',
    v_target_currency,
    v_incoterm,
    v_dest_country,
    v_dest_port,
    v_token_hash,
    v_instructions
  )
  RETURNING id INTO v_quote_id;

  -- 5. Insert Quote Items
  FOR v_item IN SELECT * FROM jsonb_array_elements(v_items)
  LOOP
    v_idx := v_idx + 1;
    INSERT INTO public.quote_items (
      quote_id,
      product_id,
      variant_id,
      sku,
      product_name,
      variant_name,
      requested_quantity,
      target_unit_price,
      line_notes,
      sort_order
    ) VALUES (
      v_quote_id,
      NULLIF(v_item->>'product_id', '')::UUID,
      NULLIF(v_item->>'variant_id', '')::UUID,
      COALESCE(v_item->>'sku', 'CUSTOM-SPEC-' || v_idx),
      COALESCE(v_item->>'product_name', 'Surgical Instrument Specimen'),
      COALESCE(v_item->>'variant_name', 'Standard Specification'),
      GREATEST(COALESCE((v_item->>'requested_quantity')::INT, 50), 1),
      (v_item->>'target_unit_price')::NUMERIC,
      v_item->>'line_notes',
      v_idx
    );
  END LOOP;

  -- 6. Initial Status History
  INSERT INTO public.quote_status_history (
    quote_id,
    from_status,
    to_status,
    actor_type,
    comment
  ) VALUES (
    v_quote_id,
    NULL,
    'submitted',
    'customer',
    'RFQ dossier submitted for pricing proposal'
  );

  -- 7. Enqueue Transactional Notification
  IF v_guest_info->>'email' IS NOT NULL THEN
    INSERT INTO public.email_outbox (
      recipient_email,
      recipient_name,
      subject,
      template_name,
      template_data,
      idempotency_key
    ) VALUES (
      v_guest_info->>'email',
      v_guest_info->>'full_name',
      'Export RFQ Received — ' || v_quote_number,
      'quote_received',
      jsonb_build_object(
        'quote_number', v_quote_number,
        'destination_country', v_dest_country,
        'incoterm', v_incoterm,
        'items_count', jsonb_array_length(v_items),
        'magic_token', v_raw_token
      ),
      'email-quote-' || v_quote_number
    );
  END IF;

  RETURN jsonb_build_object(
    'success', true,
    'quote_id', v_quote_id,
    'quote_number', v_quote_number,
    'raw_token', v_raw_token,
    'target_currency', v_target_currency,
    'incoterm', v_incoterm
  );
END;
$$;


-- --------------------------------------------------------------------
-- 4. FUNCTION: TRANSITION_ORDER (Hardened: SEC-02 / CWE-639 BOLA & CWE-426)
-- Enforces legal state machine transitions, adjusts inventory stock,
-- and validates caller authorization (orders.transition).
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.transition_order(
  p_order_id UUID,
  p_to_status order_status,
  p_actor_id UUID DEFAULT NULL,
  p_comment TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_order RECORD;
  v_item RECORD;
  v_is_legal BOOLEAN := false;
  v_effective_actor_id UUID;
  v_role TEXT;
  v_loc TEXT;
BEGIN
  -- 0. Authorization & BOLA Safeguard (SEC-02 / CWE-639)
  v_role := COALESCE(
    current_setting('request.jwt.claim.role', true),
    ''
  );

  IF v_role = 'anon' THEN
    RAISE EXCEPTION 'Access denied: anonymous users cannot transition order states'
      USING ERRCODE = '42501';
  END IF;

  -- Determine caller identity: authenticated JWT uid takes precedence over unverified p_actor_id
  v_effective_actor_id := COALESCE(auth.uid(), p_actor_id);

  IF NOT (
    v_role = 'service_role'
    OR current_user = 'postgres'
    OR public.has_permission('orders.transition', v_effective_actor_id)
    OR public.has_permission('orders.write', v_effective_actor_id)
  ) THEN
    RAISE EXCEPTION 'Access denied: caller lacks orders.transition permission'
      USING ERRCODE = '42501';
  END IF;

  -- 1. Fetch current order with row lock
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;

  IF v_order IS NULL THEN
    RAISE EXCEPTION 'Order not found' USING ERRCODE = 'P0020';
  END IF;

  IF v_order.status = p_to_status THEN
    RETURN jsonb_build_object('success', true, 'status', p_to_status, 'unchanged', true);
  END IF;

  -- 2. State Machine Transition Rules
  -- pending_verification -> confirmed, cancelled
  -- confirmed -> processing, cancelled
  -- processing -> dispatched, cancelled
  -- dispatched -> out_for_delivery, delivered, returned_rto
  -- out_for_delivery -> delivered, returned_rto
  IF v_order.status = 'pending_verification' AND p_to_status IN ('confirmed', 'cancelled') THEN
    v_is_legal := true;
  ELSIF v_order.status = 'confirmed' AND p_to_status IN ('processing', 'cancelled') THEN
    v_is_legal := true;
  ELSIF v_order.status = 'processing' AND p_to_status IN ('dispatched', 'cancelled') THEN
    v_is_legal := true;
  ELSIF v_order.status = 'dispatched' AND p_to_status IN ('out_for_delivery', 'delivered', 'returned_rto') THEN
    v_is_legal := true;
  ELSIF v_order.status = 'out_for_delivery' AND p_to_status IN ('delivered', 'returned_rto') THEN
    v_is_legal := true;
  END IF;

  IF NOT v_is_legal THEN
    RAISE EXCEPTION 'Illegal order state transition from % to %', v_order.status, p_to_status
      USING ERRCODE = 'P0021';
  END IF;

  -- 3. Stock Adjustments Based on Transition
  IF p_to_status = 'cancelled' THEN
    -- Release reservations: reduce allocated_quantity back to available on the specific warehouse (AUDIT-07)
    FOR v_item IN SELECT * FROM public.order_items WHERE order_id = p_order_id
    LOOP
      -- Resolve specific warehouse location where this order was reserved (AUDIT-07)
      SELECT location_code INTO v_loc
      FROM public.inventory_movements
      WHERE reference_id = v_order.order_number
        AND variant_id = v_item.variant_id
        AND reason = 'order_reservation'
      ORDER BY created_at DESC
      LIMIT 1;

      v_loc := COALESCE(v_loc, 'SIALKOT_CENTRAL');

      UPDATE public.inventory_levels
      SET allocated_quantity = GREATEST(allocated_quantity - v_item.quantity, 0)
      WHERE variant_id = v_item.variant_id AND location_code = v_loc;

      INSERT INTO public.inventory_movements (
        variant_id,
        location_code,
        delta,
        reason,
        reference_id,
        actor_id,
        notes
      ) VALUES (
        v_item.variant_id,
        v_loc,
        0,
        'reservation_cancellation',
        v_order.order_number,
        v_effective_actor_id,
        'Released ' || v_item.quantity || ' reserved units at ' || v_loc || ' due to order cancellation'
      );
    END LOOP;

  ELSIF p_to_status = 'dispatched' THEN
    -- Physically deduct on_hand and allocated quantities upon courier handover on the specific warehouse (AUDIT-07)
    FOR v_item IN SELECT * FROM public.order_items WHERE order_id = p_order_id
    LOOP
      -- Resolve specific warehouse location where this order was reserved (AUDIT-07)
      SELECT location_code INTO v_loc
      FROM public.inventory_movements
      WHERE reference_id = v_order.order_number
        AND variant_id = v_item.variant_id
        AND reason = 'order_reservation'
      ORDER BY created_at DESC
      LIMIT 1;

      v_loc := COALESCE(v_loc, 'SIALKOT_CENTRAL');

      UPDATE public.inventory_levels
      SET on_hand_quantity = GREATEST(on_hand_quantity - v_item.quantity, 0),
          allocated_quantity = GREATEST(allocated_quantity - v_item.quantity, 0)
      WHERE variant_id = v_item.variant_id AND location_code = v_loc;

      INSERT INTO public.inventory_movements (
        variant_id,
        location_code,
        delta,
        reason,
        reference_id,
        actor_id,
        notes
      ) VALUES (
        v_item.variant_id,
        v_loc,
        -v_item.quantity,
        'dispatch',
        v_order.order_number,
        v_effective_actor_id,
        'Deducted ' || v_item.quantity || ' units at ' || v_loc || ' for courier dispatch'
      );
    END LOOP;
  END IF;

  -- 4. Update Order Status
  UPDATE public.orders
  SET status = p_to_status,
      updated_at = NOW()
  WHERE id = p_order_id;

  -- 5. Record Status History
  INSERT INTO public.order_status_history (
    order_id,
    from_status,
    to_status,
    actor_id,
    actor_type,
    comment
  ) VALUES (
    p_order_id,
    v_order.status,
    p_to_status,
    v_effective_actor_id,
    'staff',
    COALESCE(p_comment, 'Status transitioned from ' || v_order.status || ' to ' || p_to_status)
  );

  RETURN jsonb_build_object(
    'success', true,
    'order_id', p_order_id,
    'from_status', v_order.status,
    'to_status', p_to_status
  );
END;
$$;

-- Security hardening (SEC-02 / CWE-639 BOLA):
-- Revoke execute from PUBLIC and anon; grant strictly to authenticated and service_role
REVOKE ALL ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) TO service_role;


-- --------------------------------------------------------------------
-- 5. FUNCTION: TRANSITION_QUOTE (Hardened: SEC-02 / CWE-639 BOLA & CWE-426)
-- Enforces legal RFQ dossier progression (quotes pipeline)
-- and validates caller authorization (quotes.transition).
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.transition_quote(
  p_quote_id UUID,
  p_to_status quote_status,
  p_actor_id UUID DEFAULT NULL,
  p_comment TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_quote RECORD;
  v_is_legal BOOLEAN := false;
  v_effective_actor_id UUID;
  v_role TEXT;
BEGIN
  -- 0. Authorization & BOLA Safeguard (SEC-02 / CWE-639)
  v_role := COALESCE(
    current_setting('request.jwt.claim.role', true),
    ''
  );

  IF v_role = 'anon' THEN
    RAISE EXCEPTION 'Access denied: anonymous users cannot transition quote states'
      USING ERRCODE = '42501';
  END IF;

  -- Determine caller identity: authenticated JWT uid takes precedence over unverified p_actor_id
  v_effective_actor_id := COALESCE(auth.uid(), p_actor_id);

  IF NOT (
    v_role = 'service_role'
    OR current_user = 'postgres'
    OR public.has_permission('quotes.transition', v_effective_actor_id)
    OR public.has_permission('quotes.write', v_effective_actor_id)
  ) THEN
    RAISE EXCEPTION 'Access denied: caller lacks quotes.transition permission'
      USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_quote FROM public.quotes WHERE id = p_quote_id FOR UPDATE;

  IF v_quote IS NULL THEN
    RAISE EXCEPTION 'Quote dossier not found' USING ERRCODE = 'P0030';
  END IF;

  IF v_quote.status = p_to_status THEN
    RETURN jsonb_build_object('success', true, 'status', p_to_status, 'unchanged', true);
  END IF;

  -- State Transition Rules:
  -- submitted -> under_review, rejected
  -- under_review -> pricing_proposed, rejected
  -- pricing_proposed -> negotiation, accepted, rejected, expired
  -- negotiation -> pricing_proposed, accepted, rejected
  -- accepted -> converted_to_order
  IF v_quote.status = 'submitted' AND p_to_status IN ('under_review', 'rejected') THEN
    v_is_legal := true;
  ELSIF v_quote.status = 'under_review' AND p_to_status IN ('pricing_proposed', 'rejected') THEN
    v_is_legal := true;
  ELSIF v_quote.status = 'pricing_proposed' AND p_to_status IN ('negotiation', 'accepted', 'rejected', 'expired') THEN
    v_is_legal := true;
  ELSIF v_quote.status = 'negotiation' AND p_to_status IN ('pricing_proposed', 'accepted', 'rejected') THEN
    v_is_legal := true;
  ELSIF v_quote.status = 'accepted' AND p_to_status = 'converted_to_order' THEN
    v_is_legal := true;
  END IF;

  IF NOT v_is_legal THEN
    RAISE EXCEPTION 'Illegal quote state transition from % to %', v_quote.status, p_to_status
      USING ERRCODE = 'P0031';
  END IF;

  UPDATE public.quotes
  SET status = p_to_status,
      updated_at = NOW()
  WHERE id = p_quote_id;

  INSERT INTO public.quote_status_history (
    quote_id,
    from_status,
    to_status,
    actor_id,
    actor_type,
    comment
  ) VALUES (
    p_quote_id,
    v_quote.status,
    p_to_status,
    v_effective_actor_id,
    'staff',
    COALESCE(p_comment, 'Quote transitioned to ' || p_to_status)
  );

  RETURN jsonb_build_object(
    'success', true,
    'quote_id', p_quote_id,
    'from_status', v_quote.status,
    'to_status', p_to_status
  );
END;
$$;

-- Security hardening (SEC-02 / CWE-639 BOLA):
-- Revoke execute from PUBLIC and anon; grant strictly to authenticated and service_role
REVOKE ALL ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) TO service_role;


-- --------------------------------------------------------------------
-- 6. FUNCTION: ADJUST_STOCK (Hardened: SEC-03 / CWE-862 & CWE-426)
-- Performs double-entry ledger adjustment on warehouse inventory levels
-- and validates caller authorization (inventory.adjust).
-- --------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.adjust_stock(
  p_variant_id UUID,
  p_location_code TEXT,
  p_delta INT,
  p_reason TEXT,
  p_reference_id TEXT DEFAULT NULL,
  p_actor_id UUID DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_inv RECORD;
  v_new_on_hand INT;
  v_effective_actor_id UUID;
  v_role TEXT;
BEGIN
  -- 0. Authorization & CWE-862 Safeguard (SEC-03)
  v_role := COALESCE(
    current_setting('request.jwt.claim.role', true),
    ''
  );

  IF v_role = 'anon' THEN
    RAISE EXCEPTION 'Access denied: anonymous users cannot adjust inventory stock'
      USING ERRCODE = '42501';
  END IF;

  -- Determine caller identity: authenticated JWT uid takes precedence over unverified p_actor_id
  v_effective_actor_id := COALESCE(auth.uid(), p_actor_id);

  IF NOT (
    v_role = 'service_role'
    OR current_user = 'postgres'
    OR public.has_permission('inventory.adjust', v_effective_actor_id)
  ) THEN
    RAISE EXCEPTION 'Access denied: caller lacks inventory.adjust permission'
      USING ERRCODE = '42501';
  END IF;

  -- 1. Lock or Insert inventory level row
  SELECT * INTO v_inv
  FROM public.inventory_levels
  WHERE variant_id = p_variant_id AND location_code = p_location_code
  FOR UPDATE;

  IF v_inv IS NULL THEN
    IF p_delta < 0 THEN
      RAISE EXCEPTION 'Cannot initialize warehouse stock with negative quantity (%)', p_delta USING ERRCODE = 'P0040';
    END IF;

    INSERT INTO public.inventory_levels (
      variant_id,
      location_code,
      on_hand_quantity,
      allocated_quantity
    ) VALUES (
      p_variant_id,
      p_location_code,
      p_delta,
      0
    )
    RETURNING * INTO v_inv;
  ELSE
    v_new_on_hand := v_inv.on_hand_quantity + p_delta;

    IF v_new_on_hand < 0 THEN
      RAISE EXCEPTION 'Stock adjustment would cause negative on-hand inventory (% + % = %)',
        v_inv.on_hand_quantity, p_delta, v_new_on_hand USING ERRCODE = 'P0041';
    END IF;

    IF v_new_on_hand < v_inv.allocated_quantity THEN
      RAISE EXCEPTION 'Cannot reduce on-hand quantity below currently allocated orders (New On Hand: %, Allocated: %)',
        v_new_on_hand, v_inv.allocated_quantity USING ERRCODE = 'P0042';
    END IF;

    UPDATE public.inventory_levels
    SET on_hand_quantity = v_new_on_hand,
        updated_at = NOW()
    WHERE id = v_inv.id
    RETURNING * INTO v_inv;
  END IF;

  -- 2. Insert into immutable inventory movements ledger
  INSERT INTO public.inventory_movements (
    variant_id,
    location_code,
    delta,
    reason,
    reference_id,
    actor_id,
    notes
  ) VALUES (
    p_variant_id,
    p_location_code,
    p_delta,
    p_reason,
    p_reference_id,
    v_effective_actor_id,
    p_notes
  );

  RETURN jsonb_build_object(
    'success', true,
    'variant_id', p_variant_id,
    'location_code', p_location_code,
    'on_hand_quantity', v_inv.on_hand_quantity,
    'allocated_quantity', v_inv.allocated_quantity,
    'available_quantity', (v_inv.on_hand_quantity - v_inv.allocated_quantity)
  );
END;
$$;

-- Security hardening (SEC-03 / CWE-862):
-- Revoke execute from PUBLIC and anon; grant strictly to authenticated and service_role
REVOKE ALL ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) TO service_role;

-- Security hardening (SEC-08 / CWE-306): Direct PostgREST RPC bypass of Edge Turnstile on COD & Quote submission
-- Revoke execute from PUBLIC and anon on place_cod_order & submit_quote; grant strictly to authenticated and service_role
REVOKE ALL ON FUNCTION public.place_cod_order(JSONB, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.place_cod_order(JSONB, TEXT) FROM anon;
GRANT EXECUTE ON FUNCTION public.place_cod_order(JSONB, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.place_cod_order(JSONB, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.submit_quote(JSONB) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_quote(JSONB) FROM anon;
GRANT EXECUTE ON FUNCTION public.submit_quote(JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_quote(JSONB) TO service_role;


-- ====================================================================

-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 10: COMPREHENSIVE SEED DATA
-- Task: P3-11
-- Updated with 183 real products
-- ====================================================================

-- 1. SEED DELIVERY ZONES (Pakistan Domestic Courier Coverage)
INSERT INTO public.delivery_zones (code, name, cities, base_shipping_fee_pkr, free_shipping_threshold_pkr, estimated_days, is_cod_enabled, is_active)
VALUES
  ('ZONE_MAJOR_URBAN', 'Major Metros (Lahore, Karachi, Islamabad, Sialkot, Rawalpindi)', ARRAY['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Sialkot', 'Faisalabad', 'Multan', 'Peshawar'], 350.00, 5000.00, '2-3 Business Days', true, true),
  ('ZONE_REGIONAL', 'Regional Punjab & Sindh Cities', ARRAY['Gujranwala', 'Bahawalpur', 'Sargodha', 'Sahiwal', 'Sukkur', 'Hyderabad', 'Jhelum', 'Sheikhupura'], 450.00, 8000.00, '3-5 Business Days', true, true),
  ('ZONE_REMOTE', 'Remote KPK, Balochistan, AJK & Gilgit-Baltistan', ARRAY['Quetta', 'Gwadar', 'Gilgit', 'Skardu', 'Muzaffarabad', 'Mirpur', 'Swat', 'Dera Ismail Khan'], 650.00, 12000.00, '5-7 Business Days', true, true),
  ('ZONE_EXPRESS_LHR', 'Same-Day / Next-Day Express (Lahore Corporate Hub)', ARRAY['Lahore'], 500.00, 10000.00, '24 Hours Express', true, true)
ON CONFLICT (code) DO UPDATE SET
  base_shipping_fee_pkr = EXCLUDED.base_shipping_fee_pkr,
  free_shipping_threshold_pkr = EXCLUDED.free_shipping_threshold_pkr;

-- 2. SEED CERTIFICATES
INSERT INTO public.certificates (slug, name, issuing_body, certificate_number, valid_from, valid_until, scope_description, is_active)
VALUES
  ('iso-13485-2016', 'ISO 13485:2016 Medical Devices QMS', 'TÜV SÜD Product Service GmbH', 'Q5 092734 0012 Rev. 02', '2024-01-15', '2027-01-14', 'Design, manufacture and distribution of sterile and non-sterile reusable surgical instruments.', true),
  ('ce-mdr-class-ir', 'EU MDR 2017/745 Class Ir Certification', 'BSI Group The Netherlands B.V. (NB 2797)', 'MDR 742189 R000', '2023-06-01', '2028-05-31', 'Reusable surgical instruments including scissors, forceps, needle holders and retractors under Regulation (EU) 2017/745.', true),
  ('fda-device-listing', 'US FDA Establishment Registration & Device Listing', 'U.S. Food and Drug Administration', 'FEI: 3004819204 / D392014', '2024-01-01', '2026-12-31', 'Class I surgical devices and manual surgical instruments 21 CFR 878.4800.', true),
  ('ukca-medical', 'UKCA Medical Devices Regulations 2002', 'SGS United Kingdom Limited (AB 0120)', 'UKCA 682014', '2023-09-01', '2028-08-31', 'General and cardiovascular manual surgical hand instruments conformant with UK MDR 2002.', true)
ON CONFLICT (slug) DO NOTHING;

-- 3. SEED STORE SETTINGS
INSERT INTO public.store_settings (key, value, description)
VALUES
  ('store_identity', '{"brand_name":"Wrangler Surgical Instruments","established_year":2007,"origin":"Sialkot, Pakistan","sales_hub":"Lahore, Pakistan"}'::jsonb, 'Corporate brand metadata'),
  ('contact_info', '{"sales_email":"export@wranglersurgical.com","phone":"+92 300 8612345","whatsapp":"+92 300 8612345","headquarters":"Kashmir Road, Pacca Garha, Sialkot 51310, Punjab, Pakistan","lahore_office":"Suit 402, Al-Hafeez Executive, Gulberg III, Lahore"}'::jsonb, 'Official contact and facility addresses'),
  ('financial_settings', '{"default_currency":"PKR","export_currency":"USD","ntn_number":"3194820-7","strn_number":"3277876123456","cod_max_limit_pkr":150000}'::jsonb, 'Commerce and tax rules')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- 4. SEED CATEGORIES & PRODUCTS
DO $$
DECLARE
  v_cat_id UUID;
  v_prod_id UUID;
  v_var_id UUID;
  v_cert_iso_id UUID;
  v_cert_ce_id UUID;
BEGIN
  SELECT id INTO v_cert_iso_id FROM public.certificates WHERE slug = 'iso-13485-2016';
  SELECT id INTO v_cert_ce_id FROM public.certificates WHERE slug = 'ce-mdr-class-ir';

  -- Category: Biopsy Instruments (biopsy-instruments)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Biopsy Instruments', 'biopsy-instruments', '', 'Precision handcrafted biopsy instruments manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 1: Tru-Cut Biopsy Needle — 14G
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-001', 'tru-cut-biopsy-needle-14g', 'Tru-Cut Biopsy Needle — 14G', 'active', 'Tru-Cut Biopsy Needle — 14G. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-1.jpg', 'Tru-Cut Biopsy Needle — 14G - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-001', 'Standard Variant', '150mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 2: Keyes Punch Biopsy — 3 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-002', 'keyes-punch-biopsy-3-mm', 'Keyes Punch Biopsy — 3 mm', 'active', 'Keyes Punch Biopsy — 3 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-2.jpg', 'Keyes Punch Biopsy — 3 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-002', 'Standard Variant', '120mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 3: Keyes Punch Biopsy — 6 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-003', 'keyes-punch-biopsy-6-mm', 'Keyes Punch Biopsy — 6 mm', 'active', 'Keyes Punch Biopsy — 6 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-3.jpg', 'Keyes Punch Biopsy — 6 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-003', 'Standard Variant', '120mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 4: Cervical Biopsy Forceps — Eppendorfer
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-004', 'cervical-biopsy-forceps-eppendorfer', 'Cervical Biopsy Forceps — Eppendorfer', 'active', 'Cervical Biopsy Forceps — Eppendorfer. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-4.jpg', 'Cervical Biopsy Forceps — Eppendorfer - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-004', 'Standard Variant', '280mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 5: Cervical Biopsy Forceps — Tischler
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-005', 'cervical-biopsy-forceps-tischler', 'Cervical Biopsy Forceps — Tischler', 'active', 'Cervical Biopsy Forceps — Tischler. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-5.jpg', 'Cervical Biopsy Forceps — Tischler - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-005', 'Standard Variant', '265mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 6: Bone Marrow Biopsy Needle — Jamshidi
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-006', 'bone-marrow-biopsy-needle-jamshidi', 'Bone Marrow Biopsy Needle — Jamshidi', 'active', 'Bone Marrow Biopsy Needle — Jamshidi. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-1.jpg', 'Bone Marrow Biopsy Needle — Jamshidi - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-006', 'Standard Variant', '100mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 7: Bronchial Biopsy Forceps — Alligator Jaw
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BP-007', 'bronchial-biopsy-forceps-alligator-jaw', 'Bronchial Biopsy Forceps — Alligator Jaw', 'active', 'Bronchial Biopsy Forceps — Alligator Jaw. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/biopsy-instruments/product-2.jpg', 'Bronchial Biopsy Forceps — Alligator Jaw - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BP-007', 'Standard Variant', '600mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Curettes (curettes)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Curettes', 'curettes', '', 'Precision handcrafted curettes manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 8: Volkmann Spoon Curette — Size 1 (Sharp)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-001', 'volkmann-spoon-curette-size-1-sharp', 'Volkmann Spoon Curette — Size 1 (Sharp)', 'active', 'Volkmann Spoon Curette — Size 1 (Sharp). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-1.jpg', 'Volkmann Spoon Curette — Size 1 (Sharp) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-001', 'Standard Variant', '250mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 9: Volkmann Spoon Curette — Size 3 (Sharp)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-002', 'volkmann-spoon-curette-size-3-sharp', 'Volkmann Spoon Curette — Size 3 (Sharp)', 'active', 'Volkmann Spoon Curette — Size 3 (Sharp). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-2.jpg', 'Volkmann Spoon Curette — Size 3 (Sharp) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-002', 'Standard Variant', '260mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 10: Spratt Bone Curette — 3 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-003', 'spratt-bone-curette-3-mm', 'Spratt Bone Curette — 3 mm', 'active', 'Spratt Bone Curette — 3 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-3.jpg', 'Spratt Bone Curette — 3 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-003', 'Standard Variant', '240mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 11: Bruns Bone Curette — 5 mm Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-004', 'bruns-bone-curette-5-mm-straight', 'Bruns Bone Curette — 5 mm Straight', 'active', 'Bruns Bone Curette — 5 mm Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-4.jpg', 'Bruns Bone Curette — 5 mm Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-004', 'Standard Variant', '245mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 12: Uterine Curette — Sharp, Small (4 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-005', 'uterine-curette-sharp-small-4-mm', 'Uterine Curette — Sharp, Small (4 mm)', 'active', 'Uterine Curette — Sharp, Small (4 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-5.jpg', 'Uterine Curette — Sharp, Small (4 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-005', 'Standard Variant', '280mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 13: Uterine Curette — Blunt, Medium (6 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-006', 'uterine-curette-blunt-medium-6-mm', 'Uterine Curette — Blunt, Medium (6 mm)', 'active', 'Uterine Curette — Blunt, Medium (6 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-1.jpg', 'Uterine Curette — Blunt, Medium (6 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-006', 'Standard Variant', '280mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 14: Sims Double-Ended Curette
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-007', 'sims-double-ended-curette', 'Sims Double-Ended Curette', 'active', 'Sims Double-Ended Curette. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-2.jpg', 'Sims Double-Ended Curette - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-007', 'Standard Variant', '270mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 15: Hartmann Ear Curette — Angled
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CU-008', 'hartmann-ear-curette-angled', 'Hartmann Ear Curette — Angled', 'active', 'Hartmann Ear Curette — Angled. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/curettes/product-3.jpg', 'Hartmann Ear Curette — Angled - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CU-008', 'Standard Variant', '175mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Extractors (extractors)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Extractors', 'extractors', '', 'Precision handcrafted extractors manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 16: Tooth Extraction Forceps — Lower Molars
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-001', 'tooth-extraction-forceps-lower-molars', 'Tooth Extraction Forceps — Lower Molars', 'active', 'Tooth Extraction Forceps — Lower Molars. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-1.jpg', 'Tooth Extraction Forceps — Lower Molars - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-001', 'Standard Variant', '175mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 17: Tooth Extraction Forceps — Upper Incisors
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-002', 'tooth-extraction-forceps-upper-incisors', 'Tooth Extraction Forceps — Upper Incisors', 'active', 'Tooth Extraction Forceps — Upper Incisors. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-2.jpg', 'Tooth Extraction Forceps — Upper Incisors - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-002', 'Standard Variant', '170mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 18: Tooth Extraction Forceps — Upper Wisdom
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-003', 'tooth-extraction-forceps-upper-wisdom', 'Tooth Extraction Forceps — Upper Wisdom', 'active', 'Tooth Extraction Forceps — Upper Wisdom. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-3.jpg', 'Tooth Extraction Forceps — Upper Wisdom - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-003', 'Standard Variant', '175mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 19: Foreign Body Forceps — Magill
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-004', 'foreign-body-forceps-magill', 'Foreign Body Forceps — Magill', 'active', 'Foreign Body Forceps — Magill. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-4.jpg', 'Foreign Body Forceps — Magill - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-004', 'Standard Variant', '190mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 20: Sinus Forceps — Lister
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-005', 'sinus-forceps-lister', 'Sinus Forceps — Lister', 'active', 'Sinus Forceps — Lister. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-5.jpg', 'Sinus Forceps — Lister - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-005', 'Standard Variant', '185mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 21: Stone Grasper Forceps — 3-Prong
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-EX-006', 'stone-grasper-forceps-3-prong', 'Stone Grasper Forceps — 3-Prong', 'active', 'Stone Grasper Forceps — 3-Prong. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/extractors/product-1.jpg', 'Stone Grasper Forceps — 3-Prong - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-EX-006', 'Standard Variant', '240mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Instrument Accessories (instrument-accessories)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Instrument Accessories', 'instrument-accessories', '', 'Precision handcrafted instrument accessories manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 22: Kidney Dish — Small 250 ml
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-001', 'kidney-dish-small-250-ml', 'Kidney Dish — Small 250 ml', 'active', 'Kidney Dish — Small 250 ml. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-1.jpg', 'Kidney Dish — Small 250 ml - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-001', 'Standard Variant', '100mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 23: Kidney Dish — Large 500 ml
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-002', 'kidney-dish-large-500-ml', 'Kidney Dish — Large 500 ml', 'active', 'Kidney Dish — Large 500 ml. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-2.jpg', 'Kidney Dish — Large 500 ml - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-002', 'Standard Variant', '130mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 24: Instrument Tray — Flat, 300 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-003', 'instrument-tray-flat-300-mm', 'Instrument Tray — Flat, 300 mm', 'active', 'Instrument Tray — Flat, 300 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-3.jpg', 'Instrument Tray — Flat, 300 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-003', 'Standard Variant', '200mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 25: Instrument Tray — Perforated
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-004', 'instrument-tray-perforated', 'Instrument Tray — Perforated', 'active', 'Instrument Tray — Perforated. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-4.jpg', 'Instrument Tray — Perforated - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-004', 'Standard Variant', '200mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 26: Sponge Holding Forceps — Rampley
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-005', 'sponge-holding-forceps-rampley', 'Sponge Holding Forceps — Rampley', 'active', 'Sponge Holding Forceps — Rampley. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-5.jpg', 'Sponge Holding Forceps — Rampley - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-005', 'Standard Variant', '240mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 27: Towel Clip — Cross-Action (Peers)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-006', 'towel-clip-cross-action-peers', 'Towel Clip — Cross-Action (Peers)', 'active', 'Towel Clip — Cross-Action (Peers). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-1.jpg', 'Towel Clip — Cross-Action (Peers) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-006', 'Standard Variant', '95mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 28: Blade Remover — Safety Scalpel
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-007', 'blade-remover-safety-scalpel', 'Blade Remover — Safety Scalpel', 'active', 'Blade Remover — Safety Scalpel. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-2.jpg', 'Blade Remover — Safety Scalpel - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-007', 'Standard Variant', '85mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 29: Needle Counter — Magnetic Tray
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-IA-008', 'needle-counter-magnetic-tray', 'Needle Counter — Magnetic Tray', 'active', 'Needle Counter — Magnetic Tray. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/instrument-accessories/product-3.jpg', 'Needle Counter — Magnetic Tray - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-IA-008', 'Standard Variant', '100mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Needle Holders (needle-holders)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Needle Holders', 'needle-holders', '', 'Precision handcrafted needle holders manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 30: Mayo-Hegar Needle Holder — Standard
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-001', 'mayo-hegar-needle-holder-standard', 'Mayo-Hegar Needle Holder — Standard', 'active', 'Mayo-Hegar Needle Holder — Standard. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-1.jpg', 'Mayo-Hegar Needle Holder — Standard - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-001', 'Standard Variant', '140mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 31: Mayo-Hegar Needle Holder — TC
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-002', 'mayo-hegar-needle-holder-tc', 'Mayo-Hegar Needle Holder — TC', 'active', 'Mayo-Hegar Needle Holder — TC. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-2.jpg', 'Mayo-Hegar Needle Holder — TC - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-002', 'Standard Variant', '140mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 32: Crile-Wood Needle Holder — Fine
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-003', 'crile-wood-needle-holder-fine', 'Crile-Wood Needle Holder — Fine', 'active', 'Crile-Wood Needle Holder — Fine. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-3.jpg', 'Crile-Wood Needle Holder — Fine - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-003', 'Standard Variant', '150mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 33: Ryder Needle Holder — Long
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-004', 'ryder-needle-holder-long', 'Ryder Needle Holder — Long', 'active', 'Ryder Needle Holder — Long. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-4.jpg', 'Ryder Needle Holder — Long - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-004', 'Standard Variant', '185mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 34: Castroviejo Needle Holder — Spring
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-005', 'castroviejo-needle-holder-spring', 'Castroviejo Needle Holder — Spring', 'active', 'Castroviejo Needle Holder — Spring. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-5.jpg', 'Castroviejo Needle Holder — Spring - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-005', 'Standard Variant', '140mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 35: Mathieu Needle Holder — Side-Locking
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-006', 'mathieu-needle-holder-side-locking', 'Mathieu Needle Holder — Side-Locking', 'active', 'Mathieu Needle Holder — Side-Locking. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-1.jpg', 'Mathieu Needle Holder — Side-Locking - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-006', 'Standard Variant', '155mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 36: Olsen-Hegar Needle Holder + Scissors
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-NH-007', 'olsen-hegar-needle-holder-scissors', 'Olsen-Hegar Needle Holder + Scissors', 'active', 'Olsen-Hegar Needle Holder + Scissors. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/needle-holders/product-2.jpg', 'Olsen-Hegar Needle Holder + Scissors - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-NH-007', 'Standard Variant', '140mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Retractors (retractors)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Retractors', 'retractors', '', 'Precision handcrafted retractors manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 37: Weitlaner Self-Retaining Retractor — Small
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-001', 'weitlaner-self-retaining-retractor-small', 'Weitlaner Self-Retaining Retractor — Small', 'active', 'Weitlaner Self-Retaining Retractor — Small. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-1.jpg', 'Weitlaner Self-Retaining Retractor — Small - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-001', 'Standard Variant', '130mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 38: Weitlaner Self-Retaining Retractor — Large
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-002', 'weitlaner-self-retaining-retractor-large', 'Weitlaner Self-Retaining Retractor — Large', 'active', 'Weitlaner Self-Retaining Retractor — Large. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-2.jpg', 'Weitlaner Self-Retaining Retractor — Large - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-002', 'Standard Variant', '175mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 39: Gelpi Self-Retaining Retractor
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-003', 'gelpi-self-retaining-retractor', 'Gelpi Self-Retaining Retractor', 'active', 'Gelpi Self-Retaining Retractor. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-3.jpg', 'Gelpi Self-Retaining Retractor - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-003', 'Standard Variant', '145mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 40: Balfour Abdominal Retractor — Blade
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-004', 'balfour-abdominal-retractor-blade', 'Balfour Abdominal Retractor — Blade', 'active', 'Balfour Abdominal Retractor — Blade. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-4.jpg', 'Balfour Abdominal Retractor — Blade - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-004', 'Standard Variant', '300mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 41: Langenbeck Hand Retractor
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-005', 'langenbeck-hand-retractor', 'Langenbeck Hand Retractor', 'active', 'Langenbeck Hand Retractor. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-5.jpg', 'Langenbeck Hand Retractor - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-005', 'Standard Variant', '230mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 42: US Army Retractor — Double-Ended
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-006', 'us-army-retractor-double-ended', 'US Army Retractor — Double-Ended', 'active', 'US Army Retractor — Double-Ended. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-1.jpg', 'US Army Retractor — Double-Ended - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-006', 'Standard Variant', '230mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 43: Volkmann Rake Retractor — 4-Prong Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-007', 'volkmann-rake-retractor-4-prong-sharp', 'Volkmann Rake Retractor — 4-Prong Sharp', 'active', 'Volkmann Rake Retractor — 4-Prong Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-2.jpg', 'Volkmann Rake Retractor — 4-Prong Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-007', 'Standard Variant', '210mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 44: Volkmann Rake Retractor — 6-Prong Blunt
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SR-008', 'volkmann-rake-retractor-6-prong-blunt', 'Volkmann Rake Retractor — 6-Prong Blunt', 'active', 'Volkmann Rake Retractor — 6-Prong Blunt. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/retractors/product-3.jpg', 'Volkmann Rake Retractor — 6-Prong Blunt - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SR-008', 'Standard Variant', '210mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Sounds (sounds)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Sounds', 'sounds', '', 'Precision handcrafted sounds manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 45: Sims Uterine Sound — Graduated
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-US-001', 'sims-uterine-sound-graduated', 'Sims Uterine Sound — Graduated', 'active', 'Sims Uterine Sound — Graduated. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/sounds/product-1.jpg', 'Sims Uterine Sound — Graduated - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-US-001', 'Standard Variant', '310mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 46: Malleable Uterine Sound
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-US-002', 'malleable-uterine-sound', 'Malleable Uterine Sound', 'active', 'Malleable Uterine Sound. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/sounds/product-2.jpg', 'Malleable Uterine Sound - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-US-002', 'Standard Variant', '310mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 47: Olive-Tipped Uterine Sound
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-US-003', 'olive-tipped-uterine-sound', 'Olive-Tipped Uterine Sound', 'active', 'Olive-Tipped Uterine Sound. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/sounds/product-3.jpg', 'Olive-Tipped Uterine Sound - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-US-003', 'Standard Variant', '305mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 48: Bozeman Uterine Dressing Forceps
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-US-004', 'bozeman-uterine-dressing-forceps', 'Bozeman Uterine Dressing Forceps', 'active', 'Bozeman Uterine Dressing Forceps. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/sounds/product-4.jpg', 'Bozeman Uterine Dressing Forceps - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-US-004', 'Standard Variant', '270mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 49: Simon Uterine Curettage Sound
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-US-005', 'simon-uterine-curettage-sound', 'Simon Uterine Curettage Sound', 'active', 'Simon Uterine Curettage Sound. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/sounds/product-5.jpg', 'Simon Uterine Curettage Sound - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-US-005', 'Standard Variant', '295mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Calipers (calipers)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Calipers', 'calipers', '', 'Precision handcrafted calipers manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 50: Vernier Caliper — Surgical, 150 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CG-001', 'vernier-caliper-surgical-150-mm', 'Vernier Caliper — Surgical, 150 mm', 'active', 'Vernier Caliper — Surgical, 150 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/calipers/product-1.jpg', 'Vernier Caliper — Surgical, 150 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CG-001', 'Standard Variant', '150mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 51: Castroviejo Caliper — Ophthalmic
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CG-002', 'castroviejo-caliper-ophthalmic', 'Castroviejo Caliper — Ophthalmic', 'active', 'Castroviejo Caliper — Ophthalmic. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/calipers/product-2.jpg', 'Castroviejo Caliper — Ophthalmic - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CG-002', 'Standard Variant', '90mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 52: Jameson Caliper — Ophthalmic
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CG-003', 'jameson-caliper-ophthalmic', 'Jameson Caliper — Ophthalmic', 'active', 'Jameson Caliper — Ophthalmic. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/calipers/product-3.jpg', 'Jameson Caliper — Ophthalmic - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CG-003', 'Standard Variant', '90mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 53: Martin Bone Graft Caliper
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CG-004', 'martin-bone-graft-caliper', 'Martin Bone Graft Caliper', 'active', 'Martin Bone Graft Caliper. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/calipers/product-4.jpg', 'Martin Bone Graft Caliper - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CG-004', 'Standard Variant', '130mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 54: Weitlaner Depth Gauge
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CG-005', 'weitlaner-depth-gauge', 'Weitlaner Depth Gauge', 'active', 'Weitlaner Depth Gauge. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/calipers/product-5.jpg', 'Weitlaner Depth Gauge - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CG-005', 'Standard Variant', '120mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Cutters & Pliers (cutters-pliers)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Cutters & Pliers', 'cutters-pliers', '', 'Precision handcrafted cutters & pliers manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 55: Liston Bone Cutting Forceps — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-001', 'liston-bone-cutting-forceps-straight', 'Liston Bone Cutting Forceps — Straight', 'active', 'Liston Bone Cutting Forceps — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-1.jpg', 'Liston Bone Cutting Forceps — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-001', 'Standard Variant', '170mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 56: Liston Bone Cutting Forceps — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-002', 'liston-bone-cutting-forceps-curved', 'Liston Bone Cutting Forceps — Curved', 'active', 'Liston Bone Cutting Forceps — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-2.jpg', 'Liston Bone Cutting Forceps — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-002', 'Standard Variant', '170mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 57: Wire Cutter — Heavy Orthopaedic
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-003', 'wire-cutter-heavy-orthopaedic', 'Wire Cutter — Heavy Orthopaedic', 'active', 'Wire Cutter — Heavy Orthopaedic. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-3.jpg', 'Wire Cutter — Heavy Orthopaedic - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-003', 'Standard Variant', '155mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 58: Rib Shears — Stille Horgan
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-004', 'rib-shears-stille-horgan', 'Rib Shears — Stille Horgan', 'active', 'Rib Shears — Stille Horgan. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-4.jpg', 'Rib Shears — Stille Horgan - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-004', 'Standard Variant', '230mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 59: Nail Nipper — Double-Spring
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-005', 'nail-nipper-double-spring', 'Nail Nipper — Double-Spring', 'active', 'Nail Nipper — Double-Spring. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-5.jpg', 'Nail Nipper — Double-Spring - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-005', 'Standard Variant', '130mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 60: Plaster Shears — Wolff
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CP-006', 'plaster-shears-wolff', 'Plaster Shears — Wolff', 'active', 'Plaster Shears — Wolff. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/cutters-pliers/product-1.jpg', 'Plaster Shears — Wolff - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CP-006', 'Standard Variant', '250mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Forceps (forceps)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Forceps', 'forceps', '', 'Precision handcrafted forceps manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 61: Adson Tissue Forceps — 1×2 Teeth
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-001', 'adson-tissue-forceps-1-2-teeth', 'Adson Tissue Forceps — 1×2 Teeth', 'active', 'Adson Tissue Forceps — 1×2 Teeth. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-1.jpg', 'Adson Tissue Forceps — 1×2 Teeth - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-001', 'Standard Variant', '120mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 62: Adson Tissue Forceps — Plain (No Teeth)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-002', 'adson-tissue-forceps-plain-no-teeth', 'Adson Tissue Forceps — Plain (No Teeth)', 'active', 'Adson Tissue Forceps — Plain (No Teeth). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-2.jpg', 'Adson Tissue Forceps — Plain (No Teeth) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-002', 'Standard Variant', '120mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 63: DeBakey Atraumatic Forceps
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-003', 'debakey-atraumatic-forceps', 'DeBakey Atraumatic Forceps', 'active', 'DeBakey Atraumatic Forceps. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-3.jpg', 'DeBakey Atraumatic Forceps - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-003', 'Standard Variant', '180mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 64: Russian Tissue Forceps
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-004', 'russian-tissue-forceps', 'Russian Tissue Forceps', 'active', 'Russian Tissue Forceps. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-4.jpg', 'Russian Tissue Forceps - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-004', 'Standard Variant', '150mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 65: Bonney Tissue Forceps — 1×2 Teeth
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-005', 'bonney-tissue-forceps-1-2-teeth', 'Bonney Tissue Forceps — 1×2 Teeth', 'active', 'Bonney Tissue Forceps — 1×2 Teeth. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-5.jpg', 'Bonney Tissue Forceps — 1×2 Teeth - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-005', 'Standard Variant', '185mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 66: Brown-Adson Forceps — 7×7 Teeth
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-006', 'brown-adson-forceps-7-7-teeth', 'Brown-Adson Forceps — 7×7 Teeth', 'active', 'Brown-Adson Forceps — 7×7 Teeth. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-1.jpg', 'Brown-Adson Forceps — 7×7 Teeth - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-006', 'Standard Variant', '120mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 67: Ferris-Smith Tissue Forceps
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-007', 'ferris-smith-tissue-forceps', 'Ferris-Smith Tissue Forceps', 'active', 'Ferris-Smith Tissue Forceps. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-2.jpg', 'Ferris-Smith Tissue Forceps - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-007', 'Standard Variant', '190mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 68: Kelly Hemostatic Forceps — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-008', 'kelly-hemostatic-forceps-straight', 'Kelly Hemostatic Forceps — Straight', 'active', 'Kelly Hemostatic Forceps — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-3.jpg', 'Kelly Hemostatic Forceps — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-008', 'Standard Variant', '140mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 69: Kelly Hemostatic Forceps — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-009', 'kelly-hemostatic-forceps-curved', 'Kelly Hemostatic Forceps — Curved', 'active', 'Kelly Hemostatic Forceps — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-4.jpg', 'Kelly Hemostatic Forceps — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-009', 'Standard Variant', '140mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 70: Mosquito Forceps — Straight, Fine
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TF-010', 'mosquito-forceps-straight-fine', 'Mosquito Forceps — Straight, Fine', 'active', 'Mosquito Forceps — Straight, Fine. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/forceps/product-5.jpg', 'Mosquito Forceps — Straight, Fine - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TF-010', 'Standard Variant', '125mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Knives & Scalpel (knives-scalpel)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Knives & Scalpel', 'knives-scalpel', '', 'Precision handcrafted knives & scalpel manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 71: Bard-Parker Handle No. 3
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-001', 'bard-parker-handle-no-3', 'Bard-Parker Handle No. 3', 'active', 'Bard-Parker Handle No. 3. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-1.jpg', 'Bard-Parker Handle No. 3 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-001', 'Standard Variant', '125mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 72: Bard-Parker Handle No. 4
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-002', 'bard-parker-handle-no-4', 'Bard-Parker Handle No. 4', 'active', 'Bard-Parker Handle No. 4. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-2.jpg', 'Bard-Parker Handle No. 4 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-002', 'Standard Variant', '135mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 73: Bard-Parker Handle No. 7
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-003', 'bard-parker-handle-no-7', 'Bard-Parker Handle No. 7', 'active', 'Bard-Parker Handle No. 7. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-3.jpg', 'Bard-Parker Handle No. 7 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-003', 'Standard Variant', '155mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 74: Bard-Parker Handle No. 4L — Long
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-004', 'bard-parker-handle-no-4l-long', 'Bard-Parker Handle No. 4L — Long', 'active', 'Bard-Parker Handle No. 4L — Long. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-4.jpg', 'Bard-Parker Handle No. 4L — Long - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-004', 'Standard Variant', '200mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 75: Beaver Knife Handle — Round Grip
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-005', 'beaver-knife-handle-round-grip', 'Beaver Knife Handle — Round Grip', 'active', 'Beaver Knife Handle — Round Grip. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-5.jpg', 'Beaver Knife Handle — Round Grip - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-005', 'Standard Variant', '115mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 76: Amputation Knife Handle — Large
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KS-006', 'amputation-knife-handle-large', 'Amputation Knife Handle — Large', 'active', 'Amputation Knife Handle — Large. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-scalpel/product-1.jpg', 'Amputation Knife Handle — Large - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KS-006', 'Standard Variant', '175mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Knives & Blades (knives-blades)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Knives & Blades', 'knives-blades', '', 'Precision handcrafted knives & blades manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 77: Surgical Blade No. 10
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-001', 'surgical-blade-no-10', 'Surgical Blade No. 10', 'active', 'Surgical Blade No. 10. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-1.jpg', 'Surgical Blade No. 10 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-001', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 78: Surgical Blade No. 11
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-002', 'surgical-blade-no-11', 'Surgical Blade No. 11', 'active', 'Surgical Blade No. 11. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-2.jpg', 'Surgical Blade No. 11 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-002', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 79: Surgical Blade No. 12
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-003', 'surgical-blade-no-12', 'Surgical Blade No. 12', 'active', 'Surgical Blade No. 12. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-3.jpg', 'Surgical Blade No. 12 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-003', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 80: Surgical Blade No. 15
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-004', 'surgical-blade-no-15', 'Surgical Blade No. 15', 'active', 'Surgical Blade No. 15. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-4.jpg', 'Surgical Blade No. 15 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-004', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 81: Surgical Blade No. 20
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-005', 'surgical-blade-no-20', 'Surgical Blade No. 20', 'active', 'Surgical Blade No. 20. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-5.jpg', 'Surgical Blade No. 20 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-005', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 82: Surgical Blade No. 22
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-006', 'surgical-blade-no-22', 'Surgical Blade No. 22', 'active', 'Surgical Blade No. 22. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-1.jpg', 'Surgical Blade No. 22 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-006', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 83: Surgical Blade No. 23
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-KB-007', 'surgical-blade-no-23', 'Surgical Blade No. 23', 'active', 'Surgical Blade No. 23. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from Carbon Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'Carbon Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/knives-blades/product-2.jpg', 'Surgical Blade No. 23 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-KB-007', 'Standard Variant', '140mm',
    300, 1, 1, 1,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Probes (probes)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Probes', 'probes', '', 'Precision handcrafted probes manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 84: Bowman Lacrimal Probe — Size 1/2
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-001', 'bowman-lacrimal-probe-size-1-2', 'Bowman Lacrimal Probe — Size 1/2', 'active', 'Bowman Lacrimal Probe — Size 1/2. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-1.jpg', 'Bowman Lacrimal Probe — Size 1/2 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-001', 'Standard Variant', '145mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 85: Bowman Lacrimal Probe — Size 5/6
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-002', 'bowman-lacrimal-probe-size-5-6', 'Bowman Lacrimal Probe — Size 5/6', 'active', 'Bowman Lacrimal Probe — Size 5/6. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-2.jpg', 'Bowman Lacrimal Probe — Size 5/6 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-002', 'Standard Variant', '145mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 86: Grooved Director & Tongue Tie
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-003', 'grooved-director-tongue-tie', 'Grooved Director & Tongue Tie', 'active', 'Grooved Director & Tongue Tie. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-3.jpg', 'Grooved Director & Tongue Tie - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-003', 'Standard Variant', '170mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 87: Sinus Probe — Straight, Blunt
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-004', 'sinus-probe-straight-blunt', 'Sinus Probe — Straight, Blunt', 'active', 'Sinus Probe — Straight, Blunt. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-4.jpg', 'Sinus Probe — Straight, Blunt - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-004', 'Standard Variant', '150mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 88: Sinus Probe — Malleable, Blunt
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-005', 'sinus-probe-malleable-blunt', 'Sinus Probe — Malleable, Blunt', 'active', 'Sinus Probe — Malleable, Blunt. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-5.jpg', 'Sinus Probe — Malleable, Blunt - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-005', 'Standard Variant', '160mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 89: Eye Probe — Ziegler
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PD-006', 'eye-probe-ziegler', 'Eye Probe — Ziegler', 'active', 'Eye Probe — Ziegler. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/probes/product-1.jpg', 'Eye Probe — Ziegler - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PD-006', 'Standard Variant', '130mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Rongeurs (rongeurs)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Rongeurs', 'rongeurs', '', 'Precision handcrafted rongeurs manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 90: Luer Bone Rongeur — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-001', 'luer-bone-rongeur-straight', 'Luer Bone Rongeur — Straight', 'active', 'Luer Bone Rongeur — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-1.jpg', 'Luer Bone Rongeur — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-001', 'Standard Variant', '190mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 91: Luer Bone Rongeur — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-002', 'luer-bone-rongeur-curved', 'Luer Bone Rongeur — Curved', 'active', 'Luer Bone Rongeur — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-2.jpg', 'Luer Bone Rongeur — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-002', 'Standard Variant', '190mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 92: Böhler Rongeur — Double Action
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-003', 'b-hler-rongeur-double-action', 'Böhler Rongeur — Double Action', 'active', 'Böhler Rongeur — Double Action. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-3.jpg', 'Böhler Rongeur — Double Action - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-003', 'Standard Variant', '150mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 93: Kerrison Rongeur — 2 mm Punch
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-004', 'kerrison-rongeur-2-mm-punch', 'Kerrison Rongeur — 2 mm Punch', 'active', 'Kerrison Rongeur — 2 mm Punch. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-4.jpg', 'Kerrison Rongeur — 2 mm Punch - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-004', 'Standard Variant', '180mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 94: Kerrison Rongeur — 4 mm Punch
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-005', 'kerrison-rongeur-4-mm-punch', 'Kerrison Rongeur — 4 mm Punch', 'active', 'Kerrison Rongeur — 4 mm Punch. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-5.jpg', 'Kerrison Rongeur — 4 mm Punch - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-005', 'Standard Variant', '180mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 95: Stille Bone Rongeur — Heavy
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-006', 'stille-bone-rongeur-heavy', 'Stille Bone Rongeur — Heavy', 'active', 'Stille Bone Rongeur — Heavy. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-1.jpg', 'Stille Bone Rongeur — Heavy - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-006', 'Standard Variant', '220mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 96: Duckbill Rongeur
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-BR-007', 'duckbill-rongeur', 'Duckbill Rongeur', 'active', 'Duckbill Rongeur. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/rongeurs/product-2.jpg', 'Duckbill Rongeur - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-BR-007', 'Standard Variant', '175mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Chisel & Osteotome (chisel-osteotome)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Chisel & Osteotome', 'chisel-osteotome', '', 'Precision handcrafted chisel & osteotome manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 97: Stille Bone Chisel — 6 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-001', 'stille-bone-chisel-6-mm', 'Stille Bone Chisel — 6 mm', 'active', 'Stille Bone Chisel — 6 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-1.jpg', 'Stille Bone Chisel — 6 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-001', 'Standard Variant', '200mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 98: Stille Bone Chisel — 12 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-002', 'stille-bone-chisel-12-mm', 'Stille Bone Chisel — 12 mm', 'active', 'Stille Bone Chisel — 12 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-2.jpg', 'Stille Bone Chisel — 12 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-002', 'Standard Variant', '200mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 99: Stille Bone Chisel — 20 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-003', 'stille-bone-chisel-20-mm', 'Stille Bone Chisel — 20 mm', 'active', 'Stille Bone Chisel — 20 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-3.jpg', 'Stille Bone Chisel — 20 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-003', 'Standard Variant', '200mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 100: Lambotte Osteotome — 8 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-004', 'lambotte-osteotome-8-mm', 'Lambotte Osteotome — 8 mm', 'active', 'Lambotte Osteotome — 8 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-4.jpg', 'Lambotte Osteotome — 8 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-004', 'Standard Variant', '250mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 101: Lambotte Osteotome — 15 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-005', 'lambotte-osteotome-15-mm', 'Lambotte Osteotome — 15 mm', 'active', 'Lambotte Osteotome — 15 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-5.jpg', 'Lambotte Osteotome — 15 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-005', 'Standard Variant', '250mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 102: Lambotte Osteotome — 20 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-006', 'lambotte-osteotome-20-mm', 'Lambotte Osteotome — 20 mm', 'active', 'Lambotte Osteotome — 20 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-1.jpg', 'Lambotte Osteotome — 20 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-006', 'Standard Variant', '250mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 103: Curved Osteotome — Gouge Type
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-007', 'curved-osteotome-gouge-type', 'Curved Osteotome — Gouge Type', 'active', 'Curved Osteotome — Gouge Type. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-2.jpg', 'Curved Osteotome — Gouge Type - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-007', 'Standard Variant', '160mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 104: Alexander Mastoid Chisel — 7 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-CO-008', 'alexander-mastoid-chisel-7-mm', 'Alexander Mastoid Chisel — 7 mm', 'active', 'Alexander Mastoid Chisel — 7 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/chisel-osteotome/product-3.jpg', 'Alexander Mastoid Chisel — 7 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-CO-008', 'Standard Variant', '180mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Dilators (dilators)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Dilators', 'dilators', '', 'Precision handcrafted dilators manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 105: Hegar Uterine Dilator — Size 3/4
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-001', 'hegar-uterine-dilator-size-3-4', 'Hegar Uterine Dilator — Size 3/4', 'active', 'Hegar Uterine Dilator — Size 3/4. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-1.jpg', 'Hegar Uterine Dilator — Size 3/4 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-001', 'Standard Variant', '200mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 106: Hegar Uterine Dilator — Size 7/8
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-002', 'hegar-uterine-dilator-size-7-8', 'Hegar Uterine Dilator — Size 7/8', 'active', 'Hegar Uterine Dilator — Size 7/8. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-2.jpg', 'Hegar Uterine Dilator — Size 7/8 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-002', 'Standard Variant', '200mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 107: Hegar Uterine Dilator — Size 13/14
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-003', 'hegar-uterine-dilator-size-13-14', 'Hegar Uterine Dilator — Size 13/14', 'active', 'Hegar Uterine Dilator — Size 13/14. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-3.jpg', 'Hegar Uterine Dilator — Size 13/14 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-003', 'Standard Variant', '200mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 108: Pratt Uterine Dilator — Size 13 French
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-004', 'pratt-uterine-dilator-size-13-french', 'Pratt Uterine Dilator — Size 13 French', 'active', 'Pratt Uterine Dilator — Size 13 French. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-4.jpg', 'Pratt Uterine Dilator — Size 13 French - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-004', 'Standard Variant', '250mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 109: Goodell Uterine Dilator
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-005', 'goodell-uterine-dilator', 'Goodell Uterine Dilator', 'active', 'Goodell Uterine Dilator. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-5.jpg', 'Goodell Uterine Dilator - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-005', 'Standard Variant', '255mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 110: Hanks Uterine Dilator — Set of 3
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-UD-006', 'hanks-uterine-dilator-set-of-3', 'Hanks Uterine Dilator — Set of 3', 'active', 'Hanks Uterine Dilator — Set of 3. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/dilators/product-1.jpg', 'Hanks Uterine Dilator — Set of 3 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-UD-006', 'Standard Variant', '255mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Hammers & Mallets (hammers-mallets)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Hammers & Mallets', 'hammers-mallets', '', 'Precision handcrafted hammers & mallets manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 111: Surgical Mallet — 225g, Solid Steel
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-001', 'surgical-mallet-225g-solid-steel', 'Surgical Mallet — 225g, Solid Steel', 'active', 'Surgical Mallet — 225g, Solid Steel. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-1.jpg', 'Surgical Mallet — 225g, Solid Steel - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-001', 'Standard Variant', '250mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 112: Surgical Mallet — Nylon Face Insert
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-002', 'surgical-mallet-nylon-face-insert', 'Surgical Mallet — Nylon Face Insert', 'active', 'Surgical Mallet — Nylon Face Insert. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-2.jpg', 'Surgical Mallet — Nylon Face Insert - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-002', 'Standard Variant', '250mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 113: Bone Hammer — Lead-Filled
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-003', 'bone-hammer-lead-filled', 'Bone Hammer — Lead-Filled', 'active', 'Bone Hammer — Lead-Filled. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-3.jpg', 'Bone Hammer — Lead-Filled - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-003', 'Standard Variant', '265mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 114: Reflex Hammer — Taylor Pattern
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-004', 'reflex-hammer-taylor-pattern', 'Reflex Hammer — Taylor Pattern', 'active', 'Reflex Hammer — Taylor Pattern. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-4.jpg', 'Reflex Hammer — Taylor Pattern - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-004', 'Standard Variant', '285mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 115: Reflex Hammer — Babinski Pattern
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-005', 'reflex-hammer-babinski-pattern', 'Reflex Hammer — Babinski Pattern', 'active', 'Reflex Hammer — Babinski Pattern. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-5.jpg', 'Reflex Hammer — Babinski Pattern - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-005', 'Standard Variant', '320mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 116: Bone Impactor — T-Bar Handle
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-HM-006', 'bone-impactor-t-bar-handle', 'Bone Impactor — T-Bar Handle', 'active', 'Bone Impactor — T-Bar Handle. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hammers-mallets/product-1.jpg', 'Bone Impactor — T-Bar Handle - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-HM-006', 'Standard Variant', '180mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Lid Plate (lid-plate)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Lid Plate', 'lid-plate', '', 'Precision handcrafted lid plate manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 117: Jaeger Lid Plate — Standard
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LP-001', 'jaeger-lid-plate-standard', 'Jaeger Lid Plate — Standard', 'active', 'Jaeger Lid Plate — Standard. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/lid-plate/product-1.jpg', 'Jaeger Lid Plate — Standard - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LP-001', 'Standard Variant', '65mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 118: Desmarres Lid Retractor — Small
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LP-002', 'desmarres-lid-retractor-small', 'Desmarres Lid Retractor — Small', 'active', 'Desmarres Lid Retractor — Small. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/lid-plate/product-2.jpg', 'Desmarres Lid Retractor — Small - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LP-002', 'Standard Variant', '130mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 119: Desmarres Lid Retractor — Large
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LP-003', 'desmarres-lid-retractor-large', 'Desmarres Lid Retractor — Large', 'active', 'Desmarres Lid Retractor — Large. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/lid-plate/product-3.jpg', 'Desmarres Lid Retractor — Large - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LP-003', 'Standard Variant', '135mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 120: Castroviejo Lid Speculum
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LP-004', 'castroviejo-lid-speculum', 'Castroviejo Lid Speculum', 'active', 'Castroviejo Lid Speculum. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/lid-plate/product-4.jpg', 'Castroviejo Lid Speculum - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LP-004', 'Standard Variant', '55mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 121: Jaeger Lid Plate — Perforated
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LP-005', 'jaeger-lid-plate-perforated', 'Jaeger Lid Plate — Perforated', 'active', 'Jaeger Lid Plate — Perforated. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/lid-plate/product-5.jpg', 'Jaeger Lid Plate — Perforated - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LP-005', 'Standard Variant', '65mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Punches & Snare (punches-snare)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Punches & Snare', 'punches-snare', '', 'Precision handcrafted punches & snare manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 122: Punch Biopsy Forceps — Oval Jaw
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-001', 'punch-biopsy-forceps-oval-jaw', 'Punch Biopsy Forceps — Oval Jaw', 'active', 'Punch Biopsy Forceps — Oval Jaw. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-1.jpg', 'Punch Biopsy Forceps — Oval Jaw - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-001', 'Standard Variant', '230mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 123: Tischler Cervical Biopsy Punch
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-002', 'tischler-cervical-biopsy-punch', 'Tischler Cervical Biopsy Punch', 'active', 'Tischler Cervical Biopsy Punch. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-2.jpg', 'Tischler Cervical Biopsy Punch - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-002', 'Standard Variant', '280mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 124: Gellhorn Uterine Biopsy Punch
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-003', 'gellhorn-uterine-biopsy-punch', 'Gellhorn Uterine Biopsy Punch', 'active', 'Gellhorn Uterine Biopsy Punch. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-3.jpg', 'Gellhorn Uterine Biopsy Punch - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-003', 'Standard Variant', '310mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 125: Nasal Polyp Snare — Wire Loop
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-004', 'nasal-polyp-snare-wire-loop', 'Nasal Polyp Snare — Wire Loop', 'active', 'Nasal Polyp Snare — Wire Loop. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-4.jpg', 'Nasal Polyp Snare — Wire Loop - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-004', 'Standard Variant', '200mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 126: Ear Polyp Snare — Small Loop
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-005', 'ear-polyp-snare-small-loop', 'Ear Polyp Snare — Small Loop', 'active', 'Ear Polyp Snare — Small Loop. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-5.jpg', 'Ear Polyp Snare — Small Loop - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-005', 'Standard Variant', '150mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 127: Ferris-Smith-Kerrison Punch — 3 mm
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PS-006', 'ferris-smith-kerrison-punch-3-mm', 'Ferris-Smith-Kerrison Punch — 3 mm', 'active', 'Ferris-Smith-Kerrison Punch — 3 mm. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/punches-snare/product-1.jpg', 'Ferris-Smith-Kerrison Punch — 3 mm - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PS-006', 'Standard Variant', '190mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Scalpel (scalpel)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Scalpel', 'scalpel', '', 'Precision handcrafted scalpel manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 128: Liston Amputating Scalpel — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SC-001', 'liston-amputating-scalpel-straight', 'Liston Amputating Scalpel — Straight', 'active', 'Liston Amputating Scalpel — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scalpel/product-1.jpg', 'Liston Amputating Scalpel — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SC-001', 'Standard Variant', '220mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 129: Tenotomy Knife — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SC-002', 'tenotomy-knife-straight', 'Tenotomy Knife — Straight', 'active', 'Tenotomy Knife — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scalpel/product-2.jpg', 'Tenotomy Knife — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SC-002', 'Standard Variant', '160mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 130: Myringotomy Knife — Lancet Tip
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SC-003', 'myringotomy-knife-lancet-tip', 'Myringotomy Knife — Lancet Tip', 'active', 'Myringotomy Knife — Lancet Tip. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scalpel/product-3.jpg', 'Myringotomy Knife — Lancet Tip - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SC-003', 'Standard Variant', '140mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 131: Beer Cataract Knife
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SC-004', 'beer-cataract-knife', 'Beer Cataract Knife', 'active', 'Beer Cataract Knife. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scalpel/product-4.jpg', 'Beer Cataract Knife - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SC-004', 'Standard Variant', '130mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 132: Paracentesis Trocar Knife
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SC-005', 'paracentesis-trocar-knife', 'Paracentesis Trocar Knife', 'active', 'Paracentesis Trocar Knife. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scalpel/product-5.jpg', 'Paracentesis Trocar Knife - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SC-005', 'Standard Variant', '150mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Suction Tubes (suction-tubes)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Suction Tubes', 'suction-tubes', '', 'Precision handcrafted suction tubes manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 133: Yankauer Suction Tube — Standard
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-001', 'yankauer-suction-tube-standard', 'Yankauer Suction Tube — Standard', 'active', 'Yankauer Suction Tube — Standard. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-1.jpg', 'Yankauer Suction Tube — Standard - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-001', 'Standard Variant', '280mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 134: Poole Abdominal Suction Tube
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-002', 'poole-abdominal-suction-tube', 'Poole Abdominal Suction Tube', 'active', 'Poole Abdominal Suction Tube. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-2.jpg', 'Poole Abdominal Suction Tube - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-002', 'Standard Variant', '240mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 135: Frazier Suction Tube — 8 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-003', 'frazier-suction-tube-8-fr', 'Frazier Suction Tube — 8 Fr', 'active', 'Frazier Suction Tube — 8 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-3.jpg', 'Frazier Suction Tube — 8 Fr - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-003', 'Standard Variant', '170mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 136: Frazier Suction Tube — 12 Fr
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-004', 'frazier-suction-tube-12-fr', 'Frazier Suction Tube — 12 Fr', 'active', 'Frazier Suction Tube — 12 Fr. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-4.jpg', 'Frazier Suction Tube — 12 Fr - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-004', 'Standard Variant', '175mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 137: Andrews-Pynchon Suction Tube
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-005', 'andrews-pynchon-suction-tube', 'Andrews-Pynchon Suction Tube', 'active', 'Andrews-Pynchon Suction Tube. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-5.jpg', 'Andrews-Pynchon Suction Tube - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-005', 'Standard Variant', '230mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 138: Baron Ear Suction Tube
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-ST-006', 'baron-ear-suction-tube', 'Baron Ear Suction Tube', 'active', 'Baron Ear Suction Tube. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/suction-tubes/product-1.jpg', 'Baron Ear Suction Tube - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-ST-006', 'Standard Variant', '90mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Clamps (clamps)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Clamps', 'clamps', '', 'Precision handcrafted clamps manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 139: Bulldog Clamp — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-001', 'bulldog-clamp-straight', 'Bulldog Clamp — Straight', 'active', 'Bulldog Clamp — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-1.jpg', 'Bulldog Clamp — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-001', 'Standard Variant', '45mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 140: Bulldog Clamp — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-002', 'bulldog-clamp-curved', 'Bulldog Clamp — Curved', 'active', 'Bulldog Clamp — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-2.jpg', 'Bulldog Clamp — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-002', 'Standard Variant', '45mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 141: Satinsky Partial-Occlusion Clamp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-003', 'satinsky-partial-occlusion-clamp', 'Satinsky Partial-Occlusion Clamp', 'active', 'Satinsky Partial-Occlusion Clamp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-3.jpg', 'Satinsky Partial-Occlusion Clamp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-003', 'Standard Variant', '185mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 142: Potts-Smith Clamp — Fine
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-004', 'potts-smith-clamp-fine', 'Potts-Smith Clamp — Fine', 'active', 'Potts-Smith Clamp — Fine. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-4.jpg', 'Potts-Smith Clamp — Fine - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-004', 'Standard Variant', '190mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 143: Kocher Intestinal Clamp — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-005', 'kocher-intestinal-clamp-straight', 'Kocher Intestinal Clamp — Straight', 'active', 'Kocher Intestinal Clamp — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-5.jpg', 'Kocher Intestinal Clamp — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-005', 'Standard Variant', '220mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 144: Doyen Bowel Clamp — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-006', 'doyen-bowel-clamp-curved', 'Doyen Bowel Clamp — Curved', 'active', 'Doyen Bowel Clamp — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-1.jpg', 'Doyen Bowel Clamp — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-006', 'Standard Variant', '240mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 145: Towel Clip — Backhaus Pattern
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-VC-007', 'towel-clip-backhaus-pattern', 'Towel Clip — Backhaus Pattern', 'active', 'Towel Clip — Backhaus Pattern. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/clamps/product-2.jpg', 'Towel Clip — Backhaus Pattern - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-VC-007', 'Standard Variant', '100mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Elevators (elevators)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Elevators', 'elevators', '', 'Precision handcrafted elevators manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 146: Molt Periosteal Elevator — No. 9
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-001', 'molt-periosteal-elevator-no-9', 'Molt Periosteal Elevator — No. 9', 'active', 'Molt Periosteal Elevator — No. 9. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-1.jpg', 'Molt Periosteal Elevator — No. 9 - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-001', 'Standard Variant', '170mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 147: Williger Periosteal Elevator
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-002', 'williger-periosteal-elevator', 'Williger Periosteal Elevator', 'active', 'Williger Periosteal Elevator. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-2.jpg', 'Williger Periosteal Elevator - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-002', 'Standard Variant', '165mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 148: Howarth Periosteal Raspatory
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-003', 'howarth-periosteal-raspatory', 'Howarth Periosteal Raspatory', 'active', 'Howarth Periosteal Raspatory. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-3.jpg', 'Howarth Periosteal Raspatory - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-003', 'Standard Variant', '160mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 149: Goldman Fox Periosteal Elevator
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-004', 'goldman-fox-periosteal-elevator', 'Goldman Fox Periosteal Elevator', 'active', 'Goldman Fox Periosteal Elevator. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-4.jpg', 'Goldman Fox Periosteal Elevator - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-004', 'Standard Variant', '155mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 150: Freer Septum Elevator — Double-Ended
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-005', 'freer-septum-elevator-double-ended', 'Freer Septum Elevator — Double-Ended', 'active', 'Freer Septum Elevator — Double-Ended. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-5.jpg', 'Freer Septum Elevator — Double-Ended - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-005', 'Standard Variant', '185mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 151: Langenbeck Bone Elevator — Wide
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-PE-006', 'langenbeck-bone-elevator-wide', 'Langenbeck Bone Elevator — Wide', 'active', 'Langenbeck Bone Elevator — Wide. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/elevators/product-1.jpg', 'Langenbeck Bone Elevator — Wide - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-PE-006', 'Standard Variant', '180mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Hooks (hooks)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Hooks', 'hooks', '', 'Precision handcrafted hooks manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 152: Skin Hook — Single, Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-001', 'skin-hook-single-sharp', 'Skin Hook — Single, Sharp', 'active', 'Skin Hook — Single, Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-1.jpg', 'Skin Hook — Single, Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-001', 'Standard Variant', '155mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 153: Skin Hook — Double, Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-002', 'skin-hook-double-sharp', 'Skin Hook — Double, Sharp', 'active', 'Skin Hook — Double, Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-2.jpg', 'Skin Hook — Double, Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-002', 'Standard Variant', '155mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 154: Bone Hook — Single
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-003', 'bone-hook-single', 'Bone Hook — Single', 'active', 'Bone Hook — Single. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-3.jpg', 'Bone Hook — Single - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-003', 'Standard Variant', '200mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 155: Nerve Hook — Fine
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-004', 'nerve-hook-fine', 'Nerve Hook — Fine', 'active', 'Nerve Hook — Fine. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-4.jpg', 'Nerve Hook — Fine - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-004', 'Standard Variant', '175mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 156: Tracheal Hook — Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-005', 'tracheal-hook-sharp', 'Tracheal Hook — Sharp', 'active', 'Tracheal Hook — Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-5.jpg', 'Tracheal Hook — Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-005', 'Standard Variant', '140mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 157: Tendon Hook — Double
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SH-006', 'tendon-hook-double', 'Tendon Hook — Double', 'active', 'Tendon Hook — Double. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/hooks/product-1.jpg', 'Tendon Hook — Double - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SH-006', 'Standard Variant', '160mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Mirrors (mirrors)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Mirrors', 'mirrors', '', 'Precision handcrafted mirrors manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 158: Laryngeal Mirror — Size 2 (14 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-001', 'laryngeal-mirror-size-2-14-mm', 'Laryngeal Mirror — Size 2 (14 mm)', 'active', 'Laryngeal Mirror — Size 2 (14 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-1.jpg', 'Laryngeal Mirror — Size 2 (14 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-001', 'Standard Variant', '230mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 159: Laryngeal Mirror — Size 4 (20 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-002', 'laryngeal-mirror-size-4-20-mm', 'Laryngeal Mirror — Size 4 (20 mm)', 'active', 'Laryngeal Mirror — Size 4 (20 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-2.jpg', 'Laryngeal Mirror — Size 4 (20 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-002', 'Standard Variant', '230mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 160: Laryngeal Mirror — Size 6 (26 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-003', 'laryngeal-mirror-size-6-26-mm', 'Laryngeal Mirror — Size 6 (26 mm)', 'active', 'Laryngeal Mirror — Size 6 (26 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-3.jpg', 'Laryngeal Mirror — Size 6 (26 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-003', 'Standard Variant', '230mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 161: Nasal Mirror — Thudichum Speculum
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-004', 'nasal-mirror-thudichum-speculum', 'Nasal Mirror — Thudichum Speculum', 'active', 'Nasal Mirror — Thudichum Speculum. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-4.jpg', 'Nasal Mirror — Thudichum Speculum - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-004', 'Standard Variant', '75mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 162: Aural Speculum — Small (4 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-005', 'aural-speculum-small-4-mm', 'Aural Speculum — Small (4 mm)', 'active', 'Aural Speculum — Small (4 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-5.jpg', 'Aural Speculum — Small (4 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-005', 'Standard Variant', '50mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 163: Aural Speculum — Large (8 mm)
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-006', 'aural-speculum-large-8-mm', 'Aural Speculum — Large (8 mm)', 'active', 'Aural Speculum — Large (8 mm). Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-1.jpg', 'Aural Speculum — Large (8 mm) - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-006', 'Standard Variant', '55mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 164: Posterior Pharyngeal Mirror
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-LM-007', 'posterior-pharyngeal-mirror', 'Posterior Pharyngeal Mirror', 'active', 'Posterior Pharyngeal Mirror. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/mirrors/product-2.jpg', 'Posterior Pharyngeal Mirror - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-LM-007', 'Standard Variant', '240mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Raspatory (raspatory)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Raspatory', 'raspatory', '', 'Precision handcrafted raspatory manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 165: Farabeuf Raspatory — Double-Ended
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-001', 'farabeuf-raspatory-double-ended', 'Farabeuf Raspatory — Double-Ended', 'active', 'Farabeuf Raspatory — Double-Ended. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-1.jpg', 'Farabeuf Raspatory — Double-Ended - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-001', 'Standard Variant', '190mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 166: Langenbeck Raspatory — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-002', 'langenbeck-raspatory-straight', 'Langenbeck Raspatory — Straight', 'active', 'Langenbeck Raspatory — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-2.jpg', 'Langenbeck Raspatory — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-002', 'Standard Variant', '175mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 167: Cobb Spinal Raspatory — ¾ inch
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-003', 'cobb-spinal-raspatory-inch', 'Cobb Spinal Raspatory — ¾ inch', 'active', 'Cobb Spinal Raspatory — ¾ inch. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-3.jpg', 'Cobb Spinal Raspatory — ¾ inch - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-003', 'Standard Variant', '175mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 168: Key Periosteal Elevator — Thin
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-004', 'key-periosteal-elevator-thin', 'Key Periosteal Elevator — Thin', 'active', 'Key Periosteal Elevator — Thin. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-4.jpg', 'Key Periosteal Elevator — Thin - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-004', 'Standard Variant', '160mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 169: Freer Elevator — Double-Ended
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-005', 'freer-elevator-double-ended', 'Freer Elevator — Double-Ended', 'active', 'Freer Elevator — Double-Ended. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-5.jpg', 'Freer Elevator — Double-Ended - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-005', 'Standard Variant', '185mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 170: Bristow Elevator — Angled Blade
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-RP-006', 'bristow-elevator-angled-blade', 'Bristow Elevator — Angled Blade', 'active', 'Bristow Elevator — Angled Blade. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/raspatory/product-1.jpg', 'Bristow Elevator — Angled Blade - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-RP-006', 'Standard Variant', '180mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Scissors & Shears (scissors-shears)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Scissors & Shears', 'scissors-shears', '', 'Precision handcrafted scissors & shears manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 171: Mayo Dissecting Scissors — Straight
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-001', 'mayo-dissecting-scissors-straight', 'Mayo Dissecting Scissors — Straight', 'active', 'Mayo Dissecting Scissors — Straight. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-1.jpg', 'Mayo Dissecting Scissors — Straight - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-001', 'Standard Variant', '140mm',
    1500, 5, 5, 4,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 172: Mayo Dissecting Scissors — Curved
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-002', 'mayo-dissecting-scissors-curved', 'Mayo Dissecting Scissors — Curved', 'active', 'Mayo Dissecting Scissors — Curved. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-2.jpg', 'Mayo Dissecting Scissors — Curved - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-002', 'Standard Variant', '140mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 173: Metzenbaum Scissors — Straight, Fine
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-003', 'metzenbaum-scissors-straight-fine', 'Metzenbaum Scissors — Straight, Fine', 'active', 'Metzenbaum Scissors — Straight, Fine. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-3.jpg', 'Metzenbaum Scissors — Straight, Fine - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-003', 'Standard Variant', '180mm',
    2300, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 174: Metzenbaum Scissors — Curved, Long
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-004', 'metzenbaum-scissors-curved-long', 'Metzenbaum Scissors — Curved, Long', 'active', 'Metzenbaum Scissors — Curved, Long. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-4.jpg', 'Metzenbaum Scissors — Curved, Long - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-004', 'Standard Variant', '200mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 175: Iris Scissors — Straight, Sharp-Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-005', 'iris-scissors-straight-sharp-sharp', 'Iris Scissors — Straight, Sharp-Sharp', 'active', 'Iris Scissors — Straight, Sharp-Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-5.jpg', 'Iris Scissors — Straight, Sharp-Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-005', 'Standard Variant', '115mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 176: Iris Scissors — Curved, Sharp-Sharp
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-006', 'iris-scissors-curved-sharp-sharp', 'Iris Scissors — Curved, Sharp-Sharp', 'active', 'Iris Scissors — Curved, Sharp-Sharp. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-1.jpg', 'Iris Scissors — Curved, Sharp-Sharp - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-006', 'Standard Variant', '115mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 177: Potts-Smith Cardiovascular Scissors
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-007', 'potts-smith-cardiovascular-scissors', 'Potts-Smith Cardiovascular Scissors', 'active', 'Potts-Smith Cardiovascular Scissors. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-2.jpg', 'Potts-Smith Cardiovascular Scissors - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-007', 'Standard Variant', '185mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 178: Lister Bandage Scissors
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-SS-008', 'lister-bandage-scissors', 'Lister Bandage Scissors', 'active', 'Lister Bandage Scissors. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/scissors-shears/product-3.jpg', 'Lister Bandage Scissors - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-SS-008', 'Standard Variant', '180mm',
    2100, 8, 7, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Category: Tongue Depressor (tongue-depressor)
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('Tongue Depressor', 'tongue-depressor', '', 'Precision handcrafted tongue depressor manufactured in Sialkot.', true, 1)
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;

  -- Product 179: Tongue Depressor — Adult, Wide
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TD-001', 'tongue-depressor-adult-wide', 'Tongue Depressor — Adult, Wide', 'active', 'Tongue Depressor — Adult, Wide. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/tongue-depressor/product-1.jpg', 'Tongue Depressor — Adult, Wide - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TD-001', 'Standard Variant', '155mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 180: Tongue Depressor — Paediatric, Narrow
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TD-002', 'tongue-depressor-paediatric-narrow', 'Tongue Depressor — Paediatric, Narrow', 'active', 'Tongue Depressor — Paediatric, Narrow. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/tongue-depressor/product-2.jpg', 'Tongue Depressor — Paediatric, Narrow - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TD-002', 'Standard Variant', '130mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 181: Tongue Depressor with Light Channel
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TD-003', 'tongue-depressor-with-light-channel', 'Tongue Depressor with Light Channel', 'active', 'Tongue Depressor with Light Channel. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/tongue-depressor/product-3.jpg', 'Tongue Depressor with Light Channel - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TD-003', 'Standard Variant', '155mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 182: Weider Tongue Retractor
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TD-004', 'weider-tongue-retractor', 'Weider Tongue Retractor', 'active', 'Weider Tongue Retractor. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/tongue-depressor/product-4.jpg', 'Weider Tongue Retractor - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TD-004', 'Standard Variant', '165mm',
    1700, 6, 5, 5,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

  -- Product 183: Davis Mouth Gag — Tongue Blade
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, 'WR-TD-005', 'davis-mouth-gag-tongue-blade', 'Davis Mouth Gag — Tongue Blade', 'active', 'Davis Mouth Gag — Tongue Blade. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from AISI 420 Stainless Steel with satin anti-glare finish.',
    'ward_clinic', 'reusable', 'class_i', 'AISI 420 Stainless Steel', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '/products/tongue-depressor/product-5.jpg', 'Davis Mouth Gag — Tongue Blade - Primary View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, 'WR-TD-005', 'Standard Variant', '140mm',
    1900, 7, 6, 6,
    1, 50, 1,
    true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Default Inventory Level (SIALKOT_CENTRAL)
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO UPDATE SET on_hand_quantity = EXCLUDED.on_hand_quantity;

  -- Link Certificates
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id) ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id) ON CONFLICT DO NOTHING;
  END IF;

END $$;

