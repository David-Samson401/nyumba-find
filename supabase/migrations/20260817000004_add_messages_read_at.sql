-- Add read tracking to messages so unread counts can actually decrease
ALTER TABLE messages ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ;

-- Backfill: mark all existing messages as read (so historical data doesn't
-- create phantom unread counts for users)
UPDATE messages SET read_at = now() WHERE read_at IS NULL;
