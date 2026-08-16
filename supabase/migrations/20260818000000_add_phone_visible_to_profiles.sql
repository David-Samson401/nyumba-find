ALTER TABLE profiles ADD COLUMN IF NOT EXISTS phone_visible BOOLEAN NOT NULL DEFAULT true;

DROP POLICY IF EXISTS "Anyone can view profiles" ON profiles;
CREATE POLICY "Anyone can view profiles"
  ON profiles FOR SELECT
  USING (true);
