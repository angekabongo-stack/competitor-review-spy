-- Run this in your Supabase SQL Editor
-- (Dashboard -> SQL Editor -> New query)
--
-- Idempotent lock-down for the live security advisor warnings:
--   * public.add_credits(uuid, integer) is SECURITY DEFINER and currently
--     executable by PUBLIC, anon, and authenticated via /rest/v1/rpc/add_credits
--   * public.add_credits and public.update_updated_at have a mutable search_path
--
-- Competitor Review Spy never calls add_credits from the browser, the anon
-- client, or the signed-in server client. Keep EXECUTE for service_role and
-- postgres so a future server-side credit grant can still run.
-- Safe to re-run. Each step is skipped when the function is missing.

DO $$
BEGIN
  IF to_regprocedure('public.add_credits(uuid, integer)') IS NOT NULL THEN
    REVOKE EXECUTE ON FUNCTION public.add_credits(uuid, integer) FROM PUBLIC;
    REVOKE EXECUTE ON FUNCTION public.add_credits(uuid, integer) FROM anon;
    REVOKE EXECUTE ON FUNCTION public.add_credits(uuid, integer) FROM authenticated;

    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
      GRANT EXECUTE ON FUNCTION public.add_credits(uuid, integer) TO service_role;
    END IF;

    ALTER FUNCTION public.add_credits(uuid, integer) SET search_path = public;
  END IF;

  IF to_regprocedure('public.update_updated_at()') IS NOT NULL THEN
    ALTER FUNCTION public.update_updated_at() SET search_path = public;
  END IF;
END $$;
