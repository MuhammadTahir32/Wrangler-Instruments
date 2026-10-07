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
