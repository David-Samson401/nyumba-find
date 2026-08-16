-- RPC function to increment listing view count
CREATE OR REPLACE FUNCTION increment_views(p_listing_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE listings 
  SET views = COALESCE(views, 0) + 1 
  WHERE id = p_listing_id;
END;
$$;
