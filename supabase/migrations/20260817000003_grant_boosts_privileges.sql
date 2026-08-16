-- boosts table was also missing table-level grants for authenticated role
GRANT SELECT, INSERT, UPDATE, DELETE ON public.boosts TO authenticated;
