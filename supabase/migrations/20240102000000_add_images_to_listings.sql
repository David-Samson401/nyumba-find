-- Migration: add images column to the listings table
-- Run in Supabase SQL Editor, or via: supabase db push

ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}';

-- ─── Supabase Storage policies for the "listing-images" bucket ───────────────
-- Run these if you haven't already configured them in the Supabase dashboard.
-- The bucket must exist and have "Public bucket" toggled ON so that
-- getPublicUrl() returns accessible URLs without a signed token.

-- 1. Allow anyone to INSERT (upload) objects into the bucket.
--    The anon key from the browser is enough to satisfy this policy.
CREATE POLICY IF NOT EXISTS "Public can upload listing images"
  ON storage.objects
  FOR INSERT
  TO public
  WITH CHECK (bucket_id = 'listing-images');

-- 2. Allow anyone to SELECT (list/read metadata) objects.
--    Not strictly needed for getPublicUrl(), but required if you ever
--    call storage.from('listing-images').list() client-side.
CREATE POLICY IF NOT EXISTS "Public can read listing images"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'listing-images');

-- 3. (Optional) Allow the uploader to delete their own images later.
--    Scope this to authenticated users once you add auth.
-- CREATE POLICY "Authenticated users can delete listing images"
--   ON storage.objects
--   FOR DELETE
--   TO authenticated
--   USING (bucket_id = 'listing-images');
