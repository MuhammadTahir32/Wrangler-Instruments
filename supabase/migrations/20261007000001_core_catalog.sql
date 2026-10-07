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
