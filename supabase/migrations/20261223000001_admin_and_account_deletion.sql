-- Fixes two broken features. Safe to re-run. Requires 20261223000000 (is_admin()).

BEGIN;

-- ─── Admins can moderate any listing ────────────────────────────────────────
DROP POLICY IF EXISTS "Admins can update any listing" ON public.listings;
CREATE POLICY "Admins can update any listing"
  ON public.listings FOR UPDATE TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete any listing" ON public.listings;
CREATE POLICY "Admins can delete any listing"
  ON public.listings FOR DELETE TO authenticated
  USING (public.is_admin());

-- ─── Account deletion ───────────────────────────────────────────────────────
-- The live version had an empty search_path with unqualified table names, so
-- every cleanup step was skipped and foreign keys then blocked the final delete.
-- Order matters: these tables do not cascade from auth.users. Messages go with
-- their conversation; profile, saved listings, boosts, notifications and
-- reports cascade from the user or listing.
CREATE OR REPLACE FUNCTION public.delete_user_account()
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;
  DELETE FROM public.conversations WHERE tenant_id = v_uid OR landlord_id = v_uid;
  DELETE FROM public.messages WHERE sender_id = v_uid;
  DELETE FROM public.listings WHERE landlord_id = v_uid;
  DELETE FROM auth.users WHERE id = v_uid;
END;
$$;
REVOKE ALL ON FUNCTION public.delete_user_account() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_user_account() TO authenticated;

COMMIT;
