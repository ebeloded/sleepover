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

    async getLeaderboardWithStats(day: string, limit = 50): Promise<Array<{
      user_id: string;
      display_name: string;
      score: number;
      rank: number;
    }>> {
      const result = await d1
        .prepare(`
          SELECT
            sr.user_id,
            u.display_name,
            sr.score,
            ROW_NUMBER() OVER (ORDER BY sr.score DESC) as rank
          FROM sleep_records sr
          JOIN users u ON u.id = sr.user_id
          WHERE sr.day = ?
          ORDER BY sr.score DESC
          LIMIT ?
        `)
        .bind(day, limit)
        .all<{ user_id: string; display_name: string; score: number; rank: number }>();
      return result.results;
    },

    async getUserRank(userId: string, day: string): Promise<number | null> {
      const result = await d1
        .prepare(`
          SELECT rank FROM (
            SELECT
              user_id,
              ROW_NUMBER() OVER (ORDER BY score DESC) as rank
            FROM sleep_records
            WHERE day = ?
          ) WHERE user_id = ?
        `)
        .bind(day, userId)
        .first<{ rank: number }>();
      return result?.rank ?? null;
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
