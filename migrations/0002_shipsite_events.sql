-- Additive: the site's measurement events (page_view, task_*, export*, cta_click,
-- preset_applied). Money events (purchase, refund, checkout_*) are granted only by
-- the payment platform's webhook and are refused at the events route.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT,
  occurred_at TEXT NOT NULL,
  sid TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS shipsite_events_name_time ON shipsite_events (name, occurred_at);
CREATE INDEX IF NOT EXISTS shipsite_events_sid_time ON shipsite_events (sid, occurred_at);
