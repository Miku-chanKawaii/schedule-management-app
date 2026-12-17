/*
  # Fix and rebuild the project sharing flow

  1. Modified Tables
  - `project_shares`
    - New column `recipient_id` (uuid, references auth.users, on delete cascade): the
      recipient's real user ID, resolved server-side from the recipient's account.
      Existing rows are backfilled from their `recipient_email`.
    - New partial unique index on (`project_id`, `recipient_id`) where status = 'pending'
      so the same project can never have two pending requests for the same recipient.
    - The existing SELECT policy now also matches on `recipient_id`.

  2. New Functions (all SECURITY DEFINER so recipients and senders can act on data
     they could not read directly through RLS, while the function itself enforces
     the ownership and status checks)

  - `create_project_share(p_project_id uuid, p_recipient_email text) returns uuid`
    Called by the project owner. Verifies the project belongs to the caller,
    verifies the recipient account exists, blocks sharing with yourself, blocks
    duplicate pending requests, then inserts the request with the recipient's
    resolved user ID. Raises clear errors: account not found / sharing with
    yourself / project not found / duplicate pending request.

  - `get_pending_project_shares() returns table(...)`
    Called by a recipient. Returns their pending requests with project name,
    project color, sender id and sender display name.

  - `accept_project_share(p_share_id uuid) returns uuid`
    Called by the recipient. Verifies the request belongs to the caller and is
    still pending, then in ONE transaction: copies the original project to the
    recipient (new project owned by the recipient), copies all of its tasks
    pointing at the new project, copies all schedules pointing at the new task
    IDs, and marks the request accepted. Returns the new project ID. Any failure
    rolls everything back, so no partial copies are left behind.

  - `decline_project_share(p_share_id uuid) returns void`
    Called by the recipient. Marks their pending request as rejected (the status
    value already supported by the existing schema). No project copy is made.

  3. Security
  - EXECUTE on the new functions is granted to `authenticated` only and revoked
    from PUBLIC and `anon`.
  - No service-role key or sensitive data is exposed; sender lookup returns only
    the display name and email.
*/

ALTER TABLE project_shares
  ADD COLUMN IF NOT EXISTS recipient_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

UPDATE project_shares ps
SET recipient_id = au.id
FROM auth.users au
WHERE ps.recipient_id IS NULL
  AND lower(au.email) = lower(ps.recipient_email);

CREATE UNIQUE INDEX IF NOT EXISTS uq_project_shares_pending
  ON project_shares (project_id, recipient_id)
  WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS idx_project_shares_recipient_id
  ON project_shares (recipient_id, status);

DROP POLICY IF EXISTS "select_own_shares" ON project_shares;
CREATE POLICY "select_own_shares" ON project_shares FOR SELECT
  TO authenticated USING (
    auth.uid() = sender_id
    OR recipient_id = auth.uid()
    OR recipient_email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

CREATE OR REPLACE FUNCTION create_project_share(p_project_id uuid, p_recipient_email text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sender uuid := auth.uid();
  v_recipient uuid;
  v_share_id uuid;
BEGIN
  IF v_sender IS NULL THEN
    RAISE EXCEPTION 'You must be signed in to share a project';
  END IF;

  SELECT id INTO v_recipient
  FROM auth.users
  WHERE lower(email) = lower(trim(p_recipient_email));
  IF v_recipient IS NULL THEN
    RAISE EXCEPTION 'No account exists with this email address';
  END IF;

  IF v_recipient = v_sender THEN
    RAISE EXCEPTION 'You cannot share a project with yourself';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM projects WHERE id = p_project_id AND user_id = v_sender
  ) THEN
    RAISE EXCEPTION 'Project not found';
  END IF;

  SELECT id INTO v_share_id
  FROM project_shares
  WHERE project_id = p_project_id
    AND recipient_id = v_recipient
    AND status = 'pending';
  IF v_share_id IS NOT NULL THEN
    RAISE EXCEPTION 'A pending request for this project and recipient already exists';
  END IF;

  INSERT INTO project_shares (project_id, sender_id, recipient_id, recipient_email, status)
  VALUES (p_project_id, v_sender, v_recipient, lower(trim(p_recipient_email)), 'pending')
  RETURNING id INTO v_share_id;

  RETURN v_share_id;
END;
$$;

CREATE OR REPLACE FUNCTION get_pending_project_shares()
RETURNS TABLE (
  id uuid,
  project_id uuid,
  project_name text,
  project_color text,
  sender_id uuid,
  sender_name text,
  created_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT
    ps.id,
    ps.project_id,
    pr.name,
    pr.color,
    ps.sender_id,
    COALESCE(pf.name, au.email) AS sender_name,
    ps.created_at
  FROM project_shares ps
  JOIN auth.users au ON au.id = ps.sender_id
  LEFT JOIN projects pr ON pr.id = ps.project_id
  LEFT JOIN profiles pf ON pf.id = ps.sender_id
  WHERE ps.recipient_id = auth.uid()
    AND ps.status = 'pending'
  ORDER BY ps.created_at DESC;
$$;

CREATE OR REPLACE FUNCTION accept_project_share(p_share_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_recipient uuid := auth.uid();
  v_share project_shares;
  v_source projects;
  v_new_project_id uuid;
BEGIN
  IF v_recipient IS NULL THEN
    RAISE EXCEPTION 'You must be signed in to accept a shared project';
  END IF;

  SELECT * INTO v_share
  FROM project_shares
  WHERE id = p_share_id AND recipient_id = v_recipient
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Share request not found';
  END IF;
  IF v_share.status <> 'pending' THEN
    RAISE EXCEPTION 'This request has already been handled';
  END IF;

  SELECT * INTO v_source
  FROM projects
  WHERE id = v_share.project_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'The original project no longer exists';
  END IF;

  INSERT INTO projects (user_id, name, color)
  VALUES (v_recipient, v_source.name, v_source.color)
  RETURNING id INTO v_new_project_id;

  CREATE TEMP TABLE tmp_share_task_map ON COMMIT DROP AS
  SELECT t.id AS old_id, gen_random_uuid() AS new_id
  FROM tasks t
  WHERE t.project_id = v_share.project_id;

  INSERT INTO tasks (id, project_id, title, description, status, priority, due_date)
  SELECT m.new_id, v_new_project_id, t.title, t.description, t.status, t.priority, t.due_date
  FROM tasks t
  JOIN tmp_share_task_map m ON m.old_id = t.id;

  INSERT INTO schedules (task_id, start_time, end_time, location, reminder_type, reminder_sent)
  SELECT m.new_id, s.start_time, s.end_time, s.location, s.reminder_type, false
  FROM schedules s
  JOIN tmp_share_task_map m ON m.old_id = s.task_id;

  UPDATE project_shares
  SET status = 'accepted'
  WHERE id = p_share_id;

  RETURN v_new_project_id;
END;
$$;

CREATE OR REPLACE FUNCTION decline_project_share(p_share_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_recipient uuid := auth.uid();
BEGIN
  IF v_recipient IS NULL THEN
    RAISE EXCEPTION 'You must be signed in';
  END IF;

  UPDATE project_shares
  SET status = 'rejected'
  WHERE id = p_share_id
    AND recipient_id = v_recipient
    AND status = 'pending';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Share request not found or already handled';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION create_project_share(uuid, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION get_pending_project_shares() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION accept_project_share(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION decline_project_share(uuid) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION create_project_share(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION get_pending_project_shares() TO authenticated;
GRANT EXECUTE ON FUNCTION accept_project_share(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION decline_project_share(uuid) TO authenticated;
