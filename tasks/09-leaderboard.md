# Task 09: Leaderboard Implementation

## Objective
Create a global leaderboard showing sleep score rankings.

## Steps

### 1. Update Database Helper

Add to `src/lib/server/db/index.ts`:
```typescript
// Add to createDb function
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
}
```

### 2. Create Leaderboard Page

`src/routes/+page.server.ts`:
```typescript
import type { PageServerLoad } from './$types';
import { createDb } from '$lib/server/db';

function getYesterday(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return date.toISOString().split('T')[0];
}

export const load: PageServerLoad = async ({ platform, locals }) => {
  if (!platform) {
    return {
      leaderboard: [],
      day: getYesterday(),
      userRank: null,
    };
  }

  const db = createDb(platform.env.DB);
  const day = getYesterday(); // Show yesterday's leaderboard (complete data)

  const leaderboard = await db.getLeaderboardWithStats(day, 50);

  let userRank: number | null = null;
  if (locals.user) {
    userRank = await db.getUserRank(locals.user.id, day);
  }

  return {
    leaderboard,
    day,
    userRank,
    user: locals.user ?? null,
  };
};
```

### 3. Create Leaderboard Page UI

`src/routes/+page.svelte`:
```svelte
<script lang="ts">
  import type { PageData } from './$types';

  export let data: PageData;

  function formatDay(d: string): string {
    const date = new Date(d + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.getTime() === yesterday.getTime()) {
      return "Yesterday's";
    }

    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  }

  function getScoreColor(s: number): string {
    if (s >= 85) return '#22c55e';
    if (s >= 70) return '#eab308';
    if (s >= 50) return '#f97316';
    return '#ef4444';
  }

  function getRankEmoji(rank: number): string {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '';
  }
</script>

<svelte:head>
  <title>Sleepover - Sleep Competition</title>
</svelte:head>

<div class="container">
  <header>
    <h1>Sleepover</h1>
    <p class="tagline">Compete on sleep quality with your Oura Ring</p>

    <nav>
      {#if data.user}
        <a href="/profile">My Profile</a>
      {:else}
        <a href="/login" class="cta">Connect Oura Ring</a>
      {/if}
    </nav>
  </header>

  <section class="leaderboard-section">
    <h2>{formatDay(data.day)} Leaderboard</h2>

    {#if data.userRank}
      <div class="your-rank">
        Your rank: <strong>#{data.userRank}</strong>
      </div>
    {/if}

    {#if data.leaderboard.length === 0}
      <div class="empty">
        <p>No sleep data for this day yet.</p>
        {#if !data.user}
          <p><a href="/login">Connect your Oura Ring</a> to be the first!</p>
        {/if}
      </div>
    {:else}
      <div class="leaderboard">
        {#each data.leaderboard as entry}
          <a
            href="/user/{entry.user_id}"
            class="leaderboard-entry"
            class:is-user={data.user?.id === entry.user_id}
          >
            <span class="rank">
              {getRankEmoji(entry.rank)}
              {#if !getRankEmoji(entry.rank)}
                #{entry.rank}
              {/if}
            </span>
            <span class="name">
              {entry.display_name}
              {#if data.user?.id === entry.user_id}
                <span class="you-badge">You</span>
              {/if}
            </span>
            <span class="score" style="color: {getScoreColor(entry.score)}">
              {entry.score}
            </span>
          </a>
        {/each}
      </div>
    {/if}
  </section>
</div>

<style>
  .container {
    max-width: 600px;
    margin: 0 auto;
    padding: 1rem;
  }

  header {
    text-align: center;
    margin-bottom: 2rem;
  }

  h1 {
    font-size: 2.5rem;
    margin-bottom: 0.25rem;
  }

  .tagline {
    color: #666;
    margin-bottom: 1rem;
  }

  nav a {
    display: inline-block;
    padding: 0.5rem 1rem;
    color: #0066cc;
    text-decoration: none;
  }

  nav a.cta {
    background: #0066cc;
    color: white;
    border-radius: 4px;
  }

  h2 {
    margin-bottom: 1rem;
  }

  .your-rank {
    background: #e0f0ff;
    padding: 0.75rem 1rem;
    border-radius: 4px;
    margin-bottom: 1rem;
  }

  .empty {
    text-align: center;
    padding: 2rem;
    color: #666;
  }

  .empty a {
    color: #0066cc;
  }

  .leaderboard {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .leaderboard-entry {
    display: grid;
    grid-template-columns: 60px 1fr 60px;
    gap: 1rem;
    align-items: center;
    padding: 1rem;
    background: #f9f9f9;
    border-radius: 8px;
    text-decoration: none;
    color: inherit;
    transition: background 0.2s;
  }

  .leaderboard-entry:hover {
    background: #f0f0f0;
  }

  .leaderboard-entry.is-user {
    background: #e0f0ff;
  }

  .rank {
    font-size: 1.25rem;
    font-weight: bold;
    color: #666;
  }

  .name {
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .you-badge {
    font-size: 0.75rem;
    background: #0066cc;
    color: white;
    padding: 0.125rem 0.375rem;
    border-radius: 4px;
    font-weight: normal;
  }

  .score {
    font-size: 1.5rem;
    font-weight: bold;
    text-align: right;
  }
</style>
```

### 4. Add Leaderboard Caching (Optional Optimization)

`src/lib/server/cache/leaderboard.ts`:
```typescript
const CACHE_TTL = 60 * 5; // 5 minutes

interface CachedLeaderboard {
  data: Array<{ user_id: string; display_name: string; score: number; rank: number }>;
  cachedAt: number;
}

export async function getCachedLeaderboard(
  kv: KVNamespace,
  day: string
): Promise<CachedLeaderboard | null> {
  const cached = await kv.get(`leaderboard:${day}`, 'json');
  return cached as CachedLeaderboard | null;
}

export async function setCachedLeaderboard(
  kv: KVNamespace,
  day: string,
  data: CachedLeaderboard['data']
): Promise<void> {
  const cache: CachedLeaderboard = {
    data,
    cachedAt: Date.now(),
  };
  await kv.put(`leaderboard:${day}`, JSON.stringify(cache), {
    expirationTtl: CACHE_TTL,
  });
}
```

### 5. Update Layout for Navigation

`src/routes/+layout.svelte`:
```svelte
<script lang="ts">
  import type { LayoutData } from './$types';
  export let data: LayoutData;
</script>

<slot />
```

`src/routes/+layout.server.ts`:
```typescript
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
  return {
    user: locals.user ?? null,
  };
};
```

## Acceptance Criteria
- [ ] Landing page shows leaderboard
- [ ] Yesterday's scores are displayed (complete data)
- [ ] Users are ranked by sleep score
- [ ] Top 3 have medal emojis
- [ ] Current user highlighted if logged in
- [ ] User's rank shown if on leaderboard
- [ ] Clicking entry goes to user profile
- [ ] Empty state shown when no data

## Files Created/Modified
- `src/routes/+page.svelte`
- `src/routes/+page.server.ts`
- `src/routes/+layout.svelte`
- `src/routes/+layout.server.ts`
- `src/lib/server/db/index.ts` (add methods)
- `src/lib/server/cache/leaderboard.ts`
