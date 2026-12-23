-- Lets admins remove a listing's photos when they delete the listing.
-- Safe to re-run. Requires 20261223000000 (is_admin()).
DROP POLICY IF EXISTS "Admins can delete listing images" ON storage.objects;
CREATE POLICY "Admins can delete listing images"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'listing-images' AND public.is_admin());
