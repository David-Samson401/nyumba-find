-- Add is_admin flag to profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT false;

-- Create reported_listings table
CREATE TABLE IF NOT EXISTS reported_listings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID REFERENCES listings(id) ON DELETE CASCADE,
  reporter_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'resolved')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE reported_listings ENABLE ROW LEVEL SECURITY;

-- Admins can see all reports
CREATE POLICY "Admins can view all reports"
  ON reported_listings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.is_admin = true
    )
  );

-- Authenticated users can create reports
CREATE POLICY "Authenticated users can create reports"
  ON reported_listings FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

-- Admins can update reports (resolve/review)
CREATE POLICY "Admins can update reports"
  ON reported_listings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.is_admin = true
    )
  );

-- Admins can delete reports
CREATE POLICY "Admins can delete reports"
  ON reported_listings FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.is_admin = true
    )
  );

-- Grant profiles select on is_admin for admin checks
GRANT SELECT (id, is_admin) ON profiles TO authenticated;
