# Task 03: Database Schema and Migrations

## Objective
Create D1 database schema with migrations for users and sleep records.

## Steps

### 1. Create Migrations Directory
```bash
mkdir -p migrations
```

### 2. Create Initial Migration

`migrations/0001_initial_schema.sql`:
```sql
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
```

### 3. Apply Migration Locally
```bash
npx wrangler d1 execute sleepover-db --local --file=migrations/0001_initial_schema.sql
```

### 4. Apply Migration to Remote
```bash
npx wrangler d1 execute sleepover-db --file=migrations/0001_initial_schema.sql
```

### 5. Create Database Helper Module

`src/lib/server/db/index.ts`:
```typescript
import type { D1Database } from '@cloudflare/workers-types';

export interface User {
  id: string;
  display_name: string;
  created_at: string;
  last_sync_at: string | null;
}

export interface SleepRecord {
  id: string;
  user_id: string;
  day: string;
  score: number;
  deep_sleep: number | null;
  efficiency: number | null;
  latency: number | null;
  rem_sleep: number | null;
  restfulness: number | null;
  timing: number | null;
  total_sleep: number | null;
  created_at: string;
}

export function createDb(d1: D1Database) {
  return {
    // User queries
    async getUserById(id: string): Promise<User | null> {
      return d1
        .prepare('SELECT * FROM users WHERE id = ?')
        .bind(id)
        .first<User>();
    },

    async createUser(id: string, displayName: string): Promise<void> {
      await d1
        .prepare('INSERT INTO users (id, display_name) VALUES (?, ?)')
        .bind(id, displayName)
        .run();
    },

    async updateLastSync(userId: string): Promise<void> {
      await d1
        .prepare("UPDATE users SET last_sync_at = datetime('now') WHERE id = ?")
        .bind(userId)
        .run();
    },

    // Sleep record queries
    async upsertSleepRecord(record: Omit<SleepRecord, 'created_at'>): Promise<void> {
      await d1
        .prepare(`
          INSERT INTO sleep_records (id, user_id, day, score, deep_sleep, efficiency, latency, rem_sleep, restfulness, timing, total_sleep)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(user_id, day) DO UPDATE SET
            score = excluded.score,
            deep_sleep = excluded.deep_sleep,
            efficiency = excluded.efficiency,
            latency = excluded.latency,
            rem_sleep = excluded.rem_sleep,
            restfulness = excluded.restfulness,
            timing = excluded.timing,
            total_sleep = excluded.total_sleep
        `)
        .bind(
          record.id,
          record.user_id,
          record.day,
          record.score,
          record.deep_sleep,
          record.efficiency,
          record.latency,
          record.rem_sleep,
          record.restfulness,
          record.timing,
          record.total_sleep
        )
        .run();
    },

    async getUserSleepRecords(userId: string, limit = 30): Promise<SleepRecord[]> {
      const result = await d1
        .prepare('SELECT * FROM sleep_records WHERE user_id = ? ORDER BY day DESC LIMIT ?')
        .bind(userId, limit)
        .all<SleepRecord>();
      return result.results;
    },

    async getLeaderboard(day: string, limit = 50): Promise<Array<{ user_id: string; display_name: string; score: number }>> {
      const result = await d1
        .prepare(`
          SELECT sr.user_id, u.display_name, sr.score
          FROM sleep_records sr
          JOIN users u ON u.id = sr.user_id
          WHERE sr.day = ?
          ORDER BY sr.score DESC
          LIMIT ?
        `)
        .bind(day, limit)
        .all<{ user_id: string; display_name: string; score: number }>();
      return result.results;
    },

    async getLastSyncDate(userId: string): Promise<string | null> {
      const result = await d1
        .prepare('SELECT MAX(day) as last_day FROM sleep_records WHERE user_id = ?')
        .bind(userId)
        .first<{ last_day: string | null }>();
      return result?.last_day ?? null;
    }
  };
}

export type Database = ReturnType<typeof createDb>;
```

### 6. Verify Schema
```bash
npx wrangler d1 execute sleepover-db --local --command "SELECT name FROM sqlite_master WHERE type='table'"
```

## Acceptance Criteria
- [ ] Migration file created
- [ ] Schema applied to local D1
- [ ] Schema applied to remote D1
- [ ] Database helper module with typed queries
- [ ] All indexes created

## Files Created
- `migrations/0001_initial_schema.sql`
- `src/lib/server/db/index.ts`
