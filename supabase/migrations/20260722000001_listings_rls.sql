-- RLS on listings (currently unprotected)
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

-- Anyone can read listings
DROP POLICY IF EXISTS "Anyone can read listings" ON listings;
CREATE POLICY "Anyone can read listings"
  ON listings FOR SELECT
  USING (true);

-- Only landlord can insert their own listings
DROP POLICY IF EXISTS "Landlord can insert own listings" ON listings;
CREATE POLICY "Landlord can insert own listings"
  ON listings FOR INSERT
  WITH CHECK (auth.uid() = landlord_id);

-- Only landlord can update their own listings
DROP POLICY IF EXISTS "Landlord can update own listings" ON listings;
CREATE POLICY "Landlord can update own listings"
  ON listings FOR UPDATE
  USING (auth.uid() = landlord_id);

-- Only landlord can delete their own listings
DROP POLICY IF EXISTS "Landlord can delete own listings" ON listings;
CREATE POLICY "Landlord can delete own listings"
  ON listings FOR DELETE
  USING (auth.uid() = landlord_id);

-- Add lat/lng columns used by geocoding in add-listing action
ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS lat DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS lng DOUBLE PRECISION;
