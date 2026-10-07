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
