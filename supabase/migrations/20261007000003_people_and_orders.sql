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
