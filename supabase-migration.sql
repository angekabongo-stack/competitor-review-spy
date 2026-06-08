-- Run this in your Supabase SQL Editor
-- (Dashboard → SQL Editor → New query)

-- 1. Add user_id column to analyses table
ALTER TABLE public.analyses
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- 2. Index for fast per-user lookups on the dashboard
CREATE INDEX IF NOT EXISTS analyses_user_id_idx ON public.analyses (user_id);

-- 3. RLS: allow authenticated users to read only their own analyses
--    (the service-role key used in API routes bypasses RLS automatically)
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;

-- Drop policies first if you're re-running this script
DROP POLICY IF EXISTS "Users can view own analyses" ON public.analyses;

CREATE POLICY "Users can view own analyses"
  ON public.analyses
  FOR SELECT
  USING (auth.uid() = user_id);
