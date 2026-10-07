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
