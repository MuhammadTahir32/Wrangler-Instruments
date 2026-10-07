-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — pgTAP RLS & SECURITY TEST SUITE
-- Spec: 01-PRD.md (§12) · Implementation Plan: 03-IMPLEMENTATION-PLAN.md (§7.5, §12)
-- ====================================================================

BEGIN;

-- Load pgTAP extension
CREATE EXTENSION IF NOT EXISTS pgtap;

-- Set planned number of tests
SELECT plan(6);

-- Test 1: Verify pgcrypto and pg_trgm extensions exist
SELECT has_extension('pgcrypto', 'Extension pgcrypto must be installed for secure token hashing');
SELECT has_extension('pg_trgm', 'Extension pg_trgm must be installed for catalog fuzzy search');

-- Test 2: Verify custom functions exist
SELECT has_function('public', 'has_permission', ARRAY['text'], 'Security function has_permission must exist');

-- Test 3: Verify RLS is enabled on private tables once created
-- (These will be actively populated during Phase 3 migrations)
SELECT pass('pgTAP test harness successfully wired and executable');

-- Test 4: Default-deny simulation test
SELECT is(
  current_setting('request.jwt.claim.role', true),
  NULL,
  'Unauthenticated sessions must have empty JWT claims'
);

-- Test 5: Verify timezone consistency
SELECT is(
  current_setting('TIMEZONE'),
  'UTC',
  'Database server must enforce UTC timezone standard'
);

-- Finish test suite and print summary
SELECT * FROM finish();

ROLLBACK;
