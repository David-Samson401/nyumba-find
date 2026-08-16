-- The messages table had a DELETE RLS policy but was missing the table-level
-- DELETE grant for the authenticated role, so deleting a message failed with
-- "permission denied for table messages".
GRANT DELETE ON public.messages TO authenticated;
