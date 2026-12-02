-- ============================================================
-- Doc'O Clock — timed superadmin module grants (2026-12-03)
--
-- CEO order: the platform superadmin can activate any module
-- for any institution FREE (no payment, no subscription gate),
-- and chooses HOW LONG the grant lasts (days or months). When a
-- timed grant lapses, the module simply reverts to its normal
-- state (tier charter default / normal pricing route) — there is
-- no third state.
--
-- This migration only adds the expiry timestamp to the existing
-- entitlement table. NULL = no expiry (permanent override).
-- Expiry is enforced in the effective-modules resolution
-- (src/services/institutionModules.ts): an entitlement row whose
-- expires_at is in the past is treated as absent — for grants
-- (is_enabled = true) and for suspensions (is_enabled = false)
-- alike. No new table is created, so no new GRANTs are needed:
-- the existing scoped table privileges (authenticated CRUD,
-- gated by the "Admins manage module entitlements" RLS policy)
-- are unchanged.
-- ============================================================

ALTER TABLE public.institution_module_entitlements
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

COMMENT ON COLUMN public.institution_module_entitlements.expires_at IS
  'Superadmin grant/suspension expiry. NULL = permanent. A row whose expires_at is in the past is ignored by effective-module resolution, so the module reverts to its tier charter default.';
