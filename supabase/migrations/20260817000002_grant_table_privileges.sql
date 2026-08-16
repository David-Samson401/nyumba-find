-- Grant table-level privileges to the authenticated role.
-- RLS policies control row access, but the role still needs table-level GRANTs.

-- conversations: participants need SELECT (read), INSERT (create), UPDATE (upsert), DELETE
GRANT SELECT, INSERT, UPDATE, DELETE ON public.conversations TO authenticated;

-- notifications: users need SELECT (read), UPDATE (mark read), DELETE (delete own)
GRANT SELECT, UPDATE, DELETE ON public.notifications TO authenticated;

-- messages: ensure full grants are present (already had them, but be explicit)
GRANT SELECT, INSERT, UPDATE ON public.messages TO authenticated;
