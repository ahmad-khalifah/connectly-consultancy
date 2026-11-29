-- Enquiries submitted through the website, their history, and rate-limit counters.

CREATE TABLE IF NOT EXISTS enquiries (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  type          text NOT NULL,
  status        text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'closed', 'spam')),
  name          text NOT NULL,
  email         text NOT NULL,
  company       text NOT NULL,
  role          text NOT NULL DEFAULT '',
  phone         text NOT NULL DEFAULT '',
  website       text NOT NULL DEFAULT '',
  message       text NOT NULL,
  tool_name     text,
  tool_summary  text,
  notes         text NOT NULL DEFAULT '',
  ip_hash       text,
  user_agent    text,
  notified_at   timestamptz,
  confirmed_at  timestamptz
);

CREATE INDEX IF NOT EXISTS enquiries_created_idx ON enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS enquiries_status_idx ON enquiries (status);
CREATE INDEX IF NOT EXISTS enquiries_type_idx ON enquiries (type);

CREATE TABLE IF NOT EXISTS enquiry_events (
  id          bigserial PRIMARY KEY,
  enquiry_id  uuid NOT NULL REFERENCES enquiries (id) ON DELETE CASCADE,
  at          timestamptz NOT NULL DEFAULT now(),
  actor       text NOT NULL,
  action      text NOT NULL,
  detail      text NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS enquiry_events_enquiry_idx ON enquiry_events (enquiry_id, at);

CREATE TABLE IF NOT EXISTS rate_limits (
  key       text PRIMARY KEY,
  count     integer NOT NULL,
  reset_at  timestamptz NOT NULL
);

CREATE INDEX IF NOT EXISTS rate_limits_reset_idx ON rate_limits (reset_at);
