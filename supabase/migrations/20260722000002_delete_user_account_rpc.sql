CREATE OR REPLACE FUNCTION delete_user_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- auth.users CASCADE deletes profiles, saved_listings, notifications
  -- Delete listings owned by this user first (no CASCADE on listings.landlord_id)
  DELETE FROM listings WHERE landlord_id = auth.uid();

  -- Delete the auth user (this cascades to profiles, saved_listings, notifications)
  DELETE FROM auth.users WHERE id = auth.uid();
END;
$$;
