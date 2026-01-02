-- Users table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,                    -- Oura user ID (from personal_info)
  display_name TEXT NOT NULL,             -- User-chosen display name
  created_at TEXT DEFAULT (datetime('now')),
  last_sync_at TEXT                       -- Last successful Oura sync
);

-- Sleep records (daily aggregates)
CREATE TABLE IF NOT EXISTS sleep_records (
  id TEXT PRIMARY KEY,                    -- Oura sleep record ID
  user_id TEXT NOT NULL,
  day TEXT NOT NULL,                      -- YYYY-MM-DD format
  score INTEGER NOT NULL,                 -- Overall sleep score (0-100)

  -- Score contributors (all 0-100)
  deep_sleep INTEGER,
  efficiency INTEGER,
  latency INTEGER,
  rem_sleep INTEGER,
  restfulness INTEGER,
  timing INTEGER,
  total_sleep INTEGER,

  created_at TEXT DEFAULT (datetime('now')),

  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(user_id, day)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_sleep_records_user_day
  ON sleep_records(user_id, day DESC);

CREATE INDEX IF NOT EXISTS idx_sleep_records_day_score
  ON sleep_records(day, score DESC);

CREATE INDEX IF NOT EXISTS idx_sleep_records_day
  ON sleep_records(day);
