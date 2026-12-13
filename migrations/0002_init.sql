-- Accounts, checkout and usage records for the site's Worker. The site
-- launches free first (no Google client, no payment platform connected yet),
-- so every table stays empty until the owner connects them; the routes
-- already read and write these tables, so sign-in and checkout turn on
-- without another migration.
DROP TABLE IF EXISTS contact_messages;
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  provider TEXT NOT NULL DEFAULT 'google',
  google_sub TEXT UNIQUE,
  email TEXT NOT NULL,
  name TEXT,
  tier TEXT NOT NULL DEFAULT 'free',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  tier TEXT NOT NULL,
  billing_period TEXT NOT NULL,
  amount_usd REAL NOT NULL,
  provider TEXT NOT NULL,
  provider_ref TEXT,
  status TEXT NOT NULL,
  is_intro INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS plans (
  user_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL,
  billing_period TEXT NOT NULL,
  status TEXT NOT NULL,
  current_period_end TEXT,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS export_usage (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  seconds REAL,
  meta TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT NOT NULL,
  sid TEXT,
  created_at TEXT NOT NULL
);
