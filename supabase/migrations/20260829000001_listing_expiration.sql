-- Add expires_at column to listings
ALTER TABLE listings ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;

-- Set default expiry for existing listings (30 days from creation)
UPDATE listings SET expires_at = created_at + INTERVAL '30 days' WHERE expires_at IS NULL;
