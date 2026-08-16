-- Allow conversation participants to delete conversations
DROP POLICY IF EXISTS "Participants can delete conversations" ON conversations;
CREATE POLICY "Participants can delete conversations"
  ON conversations FOR DELETE
  TO authenticated
  USING (
    tenant_id = auth.uid() OR landlord_id = auth.uid()
  );
