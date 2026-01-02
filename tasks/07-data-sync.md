# Task 07: Oura Data Sync Service

## Objective
Implement a service to sync sleep data from Oura API to the local database.

## Steps

### 1. Create Sync Service

`src/lib/server/oura/sync.ts`:
```typescript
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
```

### 2. Create Sync API Endpoint

`src/routes/api/sync/+server.ts`:
```typescript
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createDb } from '$lib/server/db';
import { syncUserSleepData } from '$lib/server/oura/sync';

export const POST: RequestHandler = async ({ locals, platform, url }) => {
  if (!locals.user || !platform) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const fullSync = url.searchParams.get('full') === 'true';

  const db = createDb(platform.env.DB);
  const result = await syncUserSleepData(
    db,
    platform.env.KV,
    platform.env.ENCRYPTION_KEY,
    locals.user.id,
    { fullSync }
  );

  if (!result.success) {
    return json({ error: result.error }, { status: 500 });
  }

  return json({
    success: true,
    recordsUpdated: result.recordsUpdated,
  });
};
```

### 3. Create Auto-Sync on Profile Load

`src/routes/profile/+page.server.ts`:
```typescript
import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { createDb } from '$lib/server/db';
import { syncUserSleepData } from '$lib/server/oura/sync';

export const load: PageServerLoad = async ({ locals, platform }) => {
  if (!locals.user) {
    throw redirect(302, '/login');
  }

  if (!platform) {
    return { user: locals.user, sleepRecords: [], syncStatus: 'error' };
  }

  const db = createDb(platform.env.DB);

  // Trigger sync in background (don't block page load)
  platform.context.waitUntil(
    syncUserSleepData(
      db,
      platform.env.KV,
      platform.env.ENCRYPTION_KEY,
      locals.user.id
    )
  );

  // Load existing records
  const sleepRecords = await db.getUserSleepRecords(locals.user.id, 30);

  return {
    user: locals.user,
    sleepRecords,
    syncStatus: 'syncing',
  };
};
```

### 4. Add Manual Sync Button Component

`src/lib/components/SyncButton.svelte`:
```svelte
<script lang="ts">
  let syncing = false;
  let result: { success: boolean; recordsUpdated?: number; error?: string } | null = null;

  async function sync(full = false) {
    syncing = true;
    result = null;

    try {
      const response = await fetch(`/api/sync${full ? '?full=true' : ''}`, {
        method: 'POST',
      });
      result = await response.json();
    } catch {
      result = { success: false, error: 'Network error' };
    } finally {
      syncing = false;
    }
  }
</script>

<div class="sync-container">
  <button on:click={() => sync()} disabled={syncing}>
    {syncing ? 'Syncing...' : 'Sync Latest'}
  </button>

  <button on:click={() => sync(true)} disabled={syncing} class="secondary">
    {syncing ? 'Syncing...' : 'Full Sync (30 days)'}
  </button>

  {#if result}
    {#if result.success}
      <span class="success">Updated {result.recordsUpdated} records</span>
    {:else}
      <span class="error">{result.error}</span>
    {/if}
  {/if}
</div>

<style>
  .sync-container {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
  }

  button {
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    background: #0066cc;
    color: white;
  }

  button:disabled {
    background: #ccc;
    cursor: not-allowed;
  }

  button.secondary {
    background: #666;
  }

  .success {
    color: #080;
    font-size: 0.875rem;
  }

  .error {
    color: #c00;
    font-size: 0.875rem;
  }
</style>
```

### 5. Export Sync Module

`src/lib/server/oura/index.ts` (update):
```typescript
export { createOuraClient, OuraApiError } from './client';
export type { OuraClient, OuraPersonalInfo, OuraDailySleep } from './client';
export { validateOuraToken } from './validate';
export type { TokenValidationResult } from './validate';
export { syncUserSleepData } from './sync';
export type { SyncResult } from './sync';
```

## Sync Strategy

1. **On Login**: Full sync of last 30 days
2. **On Profile Load**: Incremental sync (background)
3. **Manual Trigger**: User can force full sync

## Acceptance Criteria
- [ ] Sync fetches data from Oura API
- [ ] Records are upserted to D1 (no duplicates)
- [ ] Incremental sync only fetches new data
- [ ] Full sync fetches last 30 days
- [ ] Sync runs in background without blocking pages
- [ ] Manual sync button works

## Files Created/Modified
- `src/lib/server/oura/sync.ts`
- `src/lib/server/oura/index.ts`
- `src/routes/api/sync/+server.ts`
- `src/routes/profile/+page.server.ts`
- `src/lib/components/SyncButton.svelte`
