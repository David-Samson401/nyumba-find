-- Security hardening. Safe to re-run.
-- Policy names cover both this repo's migrations and the ones created directly
-- in the live project. RLS decides which ROWS a user can touch; the
-- column-level GRANTs below decide which COLUMNS.

BEGIN;

-- ─── 1. Leftover debug functions ────────────────────────────────────────────
-- seed_run() was SECURITY DEFINER, callable by anyone, and ran
-- "DELETE FROM listings". The other two only returned constants.
DROP FUNCTION IF EXISTS public.seed_run();
DROP FUNCTION IF EXISTS public.test_seed();
DROP FUNCTION IF EXISTS public.t0();

-- ─── 2. Profiles: no self-promotion to admin, no public emails/phones ───────
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT COALESCE((SELECT p.is_admin FROM public.profiles p WHERE p.id = auth.uid()), false);
$$;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
-- "id" is included because the app upserts; RLS still pins it to auth.uid().
GRANT INSERT (id, full_name, email, phone, whatsapp, location, avatar_url, updated_at,
              phone_visible, email_notifications, push_notifications, sms_alerts, language),
      UPDATE (id, full_name, email, phone, whatsapp, location, avatar_url, updated_at,
              phone_visible, email_notifications, push_notifications, sms_alerts, language)
  ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (public.is_admin());

-- Public contact card for the listing page. Only people who have a listing are
-- returned, email never is, and a hidden phone number never leaves the database.
CREATE OR REPLACE FUNCTION public.get_public_landlord_profile(p_landlord_id uuid)
RETURNS TABLE (
  full_name text, phone text, whatsapp text, avatar_url text,
  location text, created_at timestamptz, has_contact boolean
)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT p.full_name,
         CASE WHEN p.phone_visible THEN p.phone END,
         p.whatsapp, p.avatar_url, p.location, p.created_at,
         (COALESCE(btrim(p.phone), '') <> '' OR COALESCE(btrim(p.whatsapp), '') <> '')
  FROM public.profiles p
  WHERE p.id = p_landlord_id
    AND EXISTS (SELECT 1 FROM public.listings l WHERE l.landlord_id = p.id);
$$;
REVOKE ALL ON FUNCTION public.get_public_landlord_profile(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_landlord_profile(uuid) TO anon, authenticated;

-- ─── 3. Listings: owners cannot set is_featured, views or created_at ────────
REVOKE ALL ON public.listings FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.listings TO anon, authenticated;
GRANT DELETE ON public.listings TO authenticated;
GRANT INSERT (title, price, location, water_availability, bedrooms, distance_to_cbd_km,
              images, landlord_id, lat, lng, status, expires_at),
      UPDATE (title, price, location, water_availability, bedrooms, distance_to_cbd_km,
              images, lat, lng, status, expires_at)
  ON public.listings TO authenticated;

ALTER FUNCTION public.increment_views(uuid) SET search_path = public;

-- ─── 4. Boosts: only through a function that checks ownership ───────────────
REVOKE ALL ON public.boosts FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.boosts TO authenticated;

CREATE OR REPLACE FUNCTION public.activate_free_boost(p_listing_id uuid, p_tier text)
RETURNS integer -- number of days the boost lasts
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_days integer := CASE p_tier WHEN 'basic' THEN 7 WHEN 'premium' THEN 14 WHEN 'ultra' THEN 30 END;
BEGIN
  IF v_days IS NULL THEN
    RAISE EXCEPTION 'Invalid boost tier.';
  END IF;

  -- Locking the listing stops two simultaneous requests both succeeding.
  PERFORM 1 FROM public.listings
    WHERE id = p_listing_id AND landlord_id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'You do not own this listing.';
  END IF;

  UPDATE public.boosts SET status = 'expired'
    WHERE listing_id = p_listing_id AND status = 'active' AND expires_at <= now();
  IF EXISTS (SELECT 1 FROM public.boosts WHERE listing_id = p_listing_id AND status = 'active') THEN
    RAISE EXCEPTION 'This listing already has an active boost.';
  END IF;

  INSERT INTO public.boosts (listing_id, user_id, tier, expires_at)
    VALUES (p_listing_id, auth.uid(), p_tier, now() + make_interval(days => v_days));
  UPDATE public.listings SET is_featured = true WHERE id = p_listing_id;
  RETURN v_days;
END;
$$;
REVOKE ALL ON FUNCTION public.activate_free_boost(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.activate_free_boost(uuid, text) TO authenticated;

-- ─── 5. Conversations: real landlord only, participants are immutable ───────
REVOKE ALL ON public.conversations FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, DELETE ON public.conversations TO authenticated;

DROP POLICY IF EXISTS "Participants can update conversations" ON public.conversations;
DROP POLICY IF EXISTS "Participants can create conversations" ON public.conversations;
DROP POLICY IF EXISTS "Tenants can create conversations" ON public.conversations;
CREATE POLICY "Tenants can create conversations"
  ON public.conversations FOR INSERT TO authenticated
  WITH CHECK (
    tenant_id = auth.uid()
    AND landlord_id <> auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.listings l
      WHERE l.id = conversations.listing_id AND l.landlord_id = conversations.landlord_id
    )
  );

-- ─── 6. Messages: the only editable field is read_at, by the recipient ──────
REVOKE ALL ON public.messages FROM PUBLIC, anon, authenticated;
GRANT SELECT, DELETE ON public.messages TO authenticated;
GRANT INSERT (conversation_id, sender_id, content), UPDATE (read_at)
  ON public.messages TO authenticated;

DROP POLICY IF EXISTS "Participants can update messages" ON public.messages;
DROP POLICY IF EXISTS "Recipients can mark messages read" ON public.messages;
CREATE POLICY "Recipients can mark messages read"
  ON public.messages FOR UPDATE TO authenticated
  USING (
    sender_id <> auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = messages.conversation_id
        AND (c.tenant_id = auth.uid() OR c.landlord_id = auth.uid())
    )
  );

-- ─── 7. Notifications: users can only notify themselves ─────────────────────
-- Notifications for the other person are now created by a trigger on messages.
REVOKE ALL ON public.notifications FROM PUBLIC, anon, authenticated;
GRANT SELECT, DELETE, UPDATE (is_read) ON public.notifications TO authenticated;

CREATE OR REPLACE FUNCTION public.create_notification(
  p_user_id uuid, p_type text, p_title text, p_description text, p_link text DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF auth.uid() IS NULL OR p_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'You can only create notifications for yourself.' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.notifications (user_id, type, title, description, link)
    VALUES (p_user_id, p_type, p_title, p_description, p_link)
    RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;
REVOKE ALL ON FUNCTION public.create_notification(uuid, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_notification(uuid, text, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.notify_message_recipient()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  v_conv public.conversations%ROWTYPE;
  v_title text;
  v_link text := '/messages?c=' || NEW.conversation_id;
BEGIN
  SELECT * INTO v_conv FROM public.conversations WHERE id = NEW.conversation_id;

  IF NEW.sender_id = v_conv.tenant_id AND NOT EXISTS (
    SELECT 1 FROM public.messages m WHERE m.conversation_id = NEW.conversation_id AND m.id <> NEW.id
  ) THEN
    SELECT l.title INTO v_title FROM public.listings l WHERE l.id = v_conv.listing_id;
    INSERT INTO public.notifications (user_id, type, title, description, link)
      VALUES (v_conv.landlord_id, 'inquiry', 'New inquiry',
              format('Someone is interested in "%s"', v_title), v_link);
  ELSE
    INSERT INTO public.notifications (user_id, type, title, description, link)
      VALUES (CASE WHEN NEW.sender_id = v_conv.tenant_id THEN v_conv.landlord_id ELSE v_conv.tenant_id END,
              'message', 'New message',
              left(NEW.content, 100) || CASE WHEN length(NEW.content) > 100 THEN '...' ELSE '' END,
              v_link);
  END IF;
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.notify_message_recipient() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_message_created ON public.messages;
CREATE TRIGGER on_message_created
  AFTER INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.notify_message_recipient();

-- ─── 8. Storage: signed-in uploads only ─────────────────────────────────────
DROP POLICY IF EXISTS "Allow public uploads" ON storage.objects;
DROP POLICY IF EXISTS "Public can upload listing images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload listing images" ON storage.objects;
CREATE POLICY "Authenticated users can upload listing images"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'listing-images');

COMMIT;
