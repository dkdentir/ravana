
-- email_logs: track every outgoing email attempt
CREATE TABLE email_logs (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email_type    text NOT NULL CHECK (email_type IN (
                  'order_confirmation',
                  'appointment_confirmation',
                  'appointment_reminder_24h',
                  'appointment_reminder_1h',
                  'appointment_cancellation'
                )),
  recipient     text NOT NULL,
  subject       text NOT NULL,
  status        text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','failed','retrying')),
  resend_id     text,
  reference_id  uuid,          -- order id or appointment id
  retry_count   integer NOT NULL DEFAULT 0,
  last_error    text,
  sent_at       timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- updated_at auto-refresh trigger
CREATE OR REPLACE FUNCTION update_email_logs_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TRIGGER trg_email_logs_updated_at
  BEFORE UPDATE ON email_logs
  FOR EACH ROW EXECUTE FUNCTION update_email_logs_updated_at();

-- indexes for common queries
CREATE INDEX idx_email_logs_reference_id ON email_logs (reference_id);
CREATE INDEX idx_email_logs_status       ON email_logs (status);
CREATE INDEX idx_email_logs_email_type   ON email_logs (email_type);
CREATE INDEX idx_email_logs_created_at   ON email_logs (created_at DESC);

ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;

-- admins can read and update logs; anon/authenticated have no direct access
CREATE POLICY "email_logs_admin_all" ON email_logs
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Edge Functions use service-role key (bypasses RLS), so no extra policy needed.
