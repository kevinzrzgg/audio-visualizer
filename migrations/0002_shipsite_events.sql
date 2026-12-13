-- The site's measurement route (POST /api/_site/events, backend/events.mjs):
-- one row per event, written by the Worker's D1 (binding DB). Props is the
-- event's JSON body of short values; sid is the visit id when consent links
-- it, empty otherwise. Rows older than 90 days are pruned by the route.
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL DEFAULT '/',
  props TEXT,
  occurred_at TEXT NOT NULL,
  sid TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS shipsite_events_occurred_at ON shipsite_events (occurred_at);
CREATE INDEX IF NOT EXISTS shipsite_events_sid ON shipsite_events (sid);
