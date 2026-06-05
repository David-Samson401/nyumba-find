ALTER TABLE listings
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'available'
    CHECK (status IN ('available', 'occupied', 'pending')),
  ADD COLUMN IF NOT EXISTS landlord_id uuid;
