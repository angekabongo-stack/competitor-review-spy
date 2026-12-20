-- Optional. Do not run from the app. Apply by hand in the Supabase SQL editor if you want
-- ReviewReply AI emails to CRS buyers after they tick the checkout opt-in.
-- Until this column exists, checkout still works and ReviewReply AI emails stay off.

ALTER TABLE public.analyses
  ADD COLUMN IF NOT EXISTS reviewreply_opt_in boolean DEFAULT false;
