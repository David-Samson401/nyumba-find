-- Lets people remove photos they uploaded, so deleting an account can also
-- delete its photos. Safe to re-run.

BEGIN;

DROP POLICY IF EXISTS "Users can delete own listing images" ON storage.objects;
CREATE POLICY "Users can delete own listing images"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'listing-images' AND owner_id = auth.uid()::text);

-- Finds photos by uploader rather than by listing, so uploads that never made
-- it into a listing are included. Files themselves must be deleted through the
-- Storage API; deleting rows here would leave the files behind.
CREATE OR REPLACE FUNCTION public.get_my_listing_images()
RETURNS SETOF text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT o.name FROM storage.objects o
  WHERE o.bucket_id = 'listing-images' AND o.owner_id = auth.uid()::text
  ORDER BY o.name
  LIMIT 100;
$$;
REVOKE ALL ON FUNCTION public.get_my_listing_images() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_listing_images() TO authenticated;

COMMIT;
