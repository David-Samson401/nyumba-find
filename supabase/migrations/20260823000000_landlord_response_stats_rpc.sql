-- Aggregate response stats for a landlord, safe to expose publicly.
-- SECURITY DEFINER lets any visitor see aggregate counts without gaining
-- access to conversation/message rows (RLS still guards direct table reads).
-- Response rate: % of the landlord's conversations where the landlord sent
-- at least one message after the tenant's first message.
CREATE OR REPLACE FUNCTION get_landlord_response_stats(p_landlord_id UUID)
RETURNS TABLE (
  total_inquiries BIGINT,
  responded_inquiries BIGINT,
  response_rate NUMERIC
)
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  WITH inquiries AS (
    SELECT
      c.id AS conversation_id,
      EXISTS (
        SELECT 1
        FROM messages m
        WHERE m.conversation_id = c.id
          AND m.sender_id = c.landlord_id
          AND m.created_at > COALESCE(
            (
              SELECT MIN(m2.created_at)
              FROM messages m2
              WHERE m2.conversation_id = c.id
                AND m2.sender_id = c.tenant_id
            ),
            '-infinity'::timestamptz
          )
      ) AS landlord_responded
    FROM conversations c
    WHERE c.landlord_id = p_landlord_id
  )
  SELECT
    COUNT(*)::BIGINT,
    COUNT(*) FILTER (WHERE landlord_responded)::BIGINT,
    CASE WHEN COUNT(*) > 0
      THEN ROUND(COUNT(*) FILTER (WHERE landlord_responded)::NUMERIC * 100 / COUNT(*))
      ELSE NULL
    END
  FROM inquiries;
$$;

GRANT EXECUTE ON FUNCTION get_landlord_response_stats(UUID) TO anon, authenticated;
