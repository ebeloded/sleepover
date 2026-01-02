import { createOuraClient, type OuraDailySleep } from './client';
import { decryptToken } from '../auth/encryption';
import type { Database } from '../db';

export interface SyncResult {
  success: boolean;
  recordsUpdated: number;
  error?: string;
}

/**
 * Format date as YYYY-MM-DD
 */
function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

/**
 * Get date N days ago
 */
function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

/**
 * Sync sleep data for a user
 */
export async function syncUserSleepData(
  db: Database,
  kv: KVNamespace,
  encryptionKey: string,
  userId: string,
  options: {
    fullSync?: boolean; // Sync last 30 days instead of incremental
  } = {}
): Promise<SyncResult> {
  try {
    // Get encrypted token from KV
    const encryptedToken = await kv.get(`oura_token:${userId}`);
    if (!encryptedToken) {
      return { success: false, recordsUpdated: 0, error: 'No Oura token found' };
    }

    // Decrypt token
    const token = await decryptToken(encryptedToken, encryptionKey);
    const client = createOuraClient(token);

    // Determine date range
    let startDate: string;
    const endDate = formatDate(new Date());

    if (options.fullSync) {
      startDate = formatDate(daysAgo(30));
    } else {
      // Get last sync date from database
      const lastDay = await db.getLastSyncDate(userId);
      if (lastDay) {
        // Start from day after last synced day
        const lastDate = new Date(lastDay);
        lastDate.setDate(lastDate.getDate() + 1);
        startDate = formatDate(lastDate);
      } else {
        // No previous data, do full sync
        startDate = formatDate(daysAgo(30));
      }
    }

    // Skip if start date is in the future (already up to date)
    if (startDate > endDate) {
      return { success: true, recordsUpdated: 0 };
    }

    // Fetch from Oura
    const sleepRecords = await client.getDailySleep(startDate, endDate);

    // Upsert records to database
    let recordsUpdated = 0;
    for (const record of sleepRecords) {
      await db.upsertSleepRecord({
        id: record.id,
        user_id: userId,
        day: record.day,
        score: record.score,
        deep_sleep: record.contributors.deep_sleep,
        efficiency: record.contributors.efficiency,
        latency: record.contributors.latency,
        rem_sleep: record.contributors.rem_sleep,
        restfulness: record.contributors.restfulness,
        timing: record.contributors.timing,
        total_sleep: record.contributors.total_sleep,
      });
      recordsUpdated++;
    }

    // Update last sync timestamp
    await db.updateLastSync(userId);

    return { success: true, recordsUpdated };
  } catch (error) {
    console.error('Sync error:', error);
    return {
      success: false,
      recordsUpdated: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
