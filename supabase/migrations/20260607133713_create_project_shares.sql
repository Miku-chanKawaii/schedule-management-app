CREATE TABLE project_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL,
  recipient_email text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE project_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_shares" ON project_shares FOR SELECT
  TO authenticated USING (
    auth.uid() = sender_id OR recipient_email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

CREATE POLICY "insert_own_shares" ON project_shares FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "update_own_shares" ON project_shares FOR UPDATE
  TO authenticated USING (
    recipient_email = (SELECT email FROM auth.users WHERE id = auth.uid())
  ) WITH CHECK (
    recipient_email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

CREATE POLICY "delete_own_shares" ON project_shares FOR DELETE
  TO authenticated USING (auth.uid() = sender_id);

CREATE INDEX idx_project_shares_recipient ON project_shares(recipient_email, status);
