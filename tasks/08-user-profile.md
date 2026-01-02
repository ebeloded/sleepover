# Task 08: User Profile Page

## Objective
Create a profile page showing the user's sleep stats and recent history.

## Steps

### 1. Create Profile Page

`src/routes/profile/+page.svelte`:
```svelte
<script lang="ts">
  import type { PageData } from './$types';
  import SyncButton from '$lib/components/SyncButton.svelte';
  import SleepScoreCard from '$lib/components/SleepScoreCard.svelte';
  import SleepHistory from '$lib/components/SleepHistory.svelte';

  export let data: PageData;

  $: latestScore = data.sleepRecords[0]?.score ?? null;
  $: averageScore = data.sleepRecords.length > 0
    ? Math.round(data.sleepRecords.reduce((sum, r) => sum + r.score, 0) / data.sleepRecords.length)
    : null;
</script>

<svelte:head>
  <title>My Profile - Sleepover</title>
</svelte:head>

<div class="profile-container">
  <header>
    <h1>Welcome, {data.user.display_name}</h1>
    <SyncButton />
  </header>

  <section class="stats-grid">
    <SleepScoreCard
      label="Last Night"
      score={latestScore}
      day={data.sleepRecords[0]?.day}
    />
    <SleepScoreCard
      label="30-Day Average"
      score={averageScore}
    />
    <div class="stat-card">
      <span class="label">Tracked Days</span>
      <span class="value">{data.sleepRecords.length}</span>
    </div>
  </section>

  <section class="history">
    <h2>Sleep History</h2>
    <SleepHistory records={data.sleepRecords} />
  </section>

  <section class="actions">
    <form action="/logout" method="POST">
      <button type="submit" class="logout-btn">Disconnect Oura</button>
    </form>
  </section>
</div>

<style>
  .profile-container {
    max-width: 800px;
    margin: 0 auto;
    padding: 1rem;
  }

  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    flex-wrap: wrap;
    gap: 1rem;
  }

  h1 {
    margin: 0;
  }

  h2 {
    margin-top: 2rem;
    margin-bottom: 1rem;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 1rem;
  }

  .stat-card {
    background: #f5f5f5;
    padding: 1.5rem;
    border-radius: 8px;
    text-align: center;
  }

  .stat-card .label {
    display: block;
    font-size: 0.875rem;
    color: #666;
    margin-bottom: 0.5rem;
  }

  .stat-card .value {
    display: block;
    font-size: 2rem;
    font-weight: bold;
  }

  .actions {
    margin-top: 3rem;
    padding-top: 2rem;
    border-top: 1px solid #eee;
  }

  .logout-btn {
    padding: 0.5rem 1rem;
    background: #dc3545;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }

  .logout-btn:hover {
    background: #c82333;
  }
</style>
```

### 2. Create Sleep Score Card Component

`src/lib/components/SleepScoreCard.svelte`:
```svelte
<script lang="ts">
  export let label: string;
  export let score: number | null;
  export let day: string | undefined = undefined;

  function getScoreColor(s: number): string {
    if (s >= 85) return '#22c55e'; // green
    if (s >= 70) return '#eab308'; // yellow
    if (s >= 50) return '#f97316'; // orange
    return '#ef4444'; // red
  }

  function formatDay(d: string): string {
    const date = new Date(d + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.getTime() === today.getTime()) return 'Today';
    if (date.getTime() === yesterday.getTime()) return 'Yesterday';

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
</script>

<div class="score-card">
  <span class="label">{label}</span>
  {#if score !== null}
    <span class="score" style="color: {getScoreColor(score)}">{score}</span>
    {#if day}
      <span class="day">{formatDay(day)}</span>
    {/if}
  {:else}
    <span class="no-data">No data</span>
  {/if}
</div>

<style>
  .score-card {
    background: #f5f5f5;
    padding: 1.5rem;
    border-radius: 8px;
    text-align: center;
  }

  .label {
    display: block;
    font-size: 0.875rem;
    color: #666;
    margin-bottom: 0.5rem;
  }

  .score {
    display: block;
    font-size: 3rem;
    font-weight: bold;
    line-height: 1;
  }

  .day {
    display: block;
    font-size: 0.75rem;
    color: #888;
    margin-top: 0.25rem;
  }

  .no-data {
    display: block;
    font-size: 1.5rem;
    color: #999;
  }
</style>
```

### 3. Create Sleep History Component

`src/lib/components/SleepHistory.svelte`:
```svelte
<script lang="ts">
  import type { SleepRecord } from '$lib/server/db';

  export let records: SleepRecord[];

  function getScoreColor(s: number): string {
    if (s >= 85) return '#22c55e';
    if (s >= 70) return '#eab308';
    if (s >= 50) return '#f97316';
    return '#ef4444';
  }

  function formatDay(d: string): string {
    const date = new Date(d + 'T00:00:00');
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }
</script>

{#if records.length === 0}
  <p class="empty">No sleep data yet. Sync to get your latest data.</p>
{:else}
  <div class="history-list">
    {#each records as record}
      <div class="history-item">
        <span class="day">{formatDay(record.day)}</span>
        <div class="score-bar">
          <div
            class="score-fill"
            style="width: {record.score}%; background: {getScoreColor(record.score)}"
          />
        </div>
        <span class="score" style="color: {getScoreColor(record.score)}">
          {record.score}
        </span>
      </div>
    {/each}
  </div>
{/if}

<style>
  .empty {
    color: #666;
    font-style: italic;
  }

  .history-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .history-item {
    display: grid;
    grid-template-columns: 120px 1fr 50px;
    gap: 1rem;
    align-items: center;
    padding: 0.5rem;
    background: #fafafa;
    border-radius: 4px;
  }

  .day {
    font-size: 0.875rem;
    color: #666;
  }

  .score-bar {
    height: 8px;
    background: #eee;
    border-radius: 4px;
    overflow: hidden;
  }

  .score-fill {
    height: 100%;
    border-radius: 4px;
    transition: width 0.3s ease;
  }

  .score {
    font-weight: bold;
    text-align: right;
  }
</style>
```

### 4. Create Public Profile Page

`src/routes/user/[id]/+page.server.ts`:
```typescript
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { createDb } from '$lib/server/db';

export const load: PageServerLoad = async ({ params, platform }) => {
  if (!platform) {
    throw error(500, 'Platform not available');
  }

  const db = createDb(platform.env.DB);
  const user = await db.getUserById(params.id);

  if (!user) {
    throw error(404, 'User not found');
  }

  const sleepRecords = await db.getUserSleepRecords(params.id, 30);

  return {
    user,
    sleepRecords,
  };
};
```

`src/routes/user/[id]/+page.svelte`:
```svelte
<script lang="ts">
  import type { PageData } from './$types';
  import SleepScoreCard from '$lib/components/SleepScoreCard.svelte';
  import SleepHistory from '$lib/components/SleepHistory.svelte';

  export let data: PageData;

  $: latestScore = data.sleepRecords[0]?.score ?? null;
  $: averageScore = data.sleepRecords.length > 0
    ? Math.round(data.sleepRecords.reduce((sum, r) => sum + r.score, 0) / data.sleepRecords.length)
    : null;
</script>

<svelte:head>
  <title>{data.user.display_name} - Sleepover</title>
</svelte:head>

<div class="profile-container">
  <header>
    <h1>{data.user.display_name}</h1>
  </header>

  <section class="stats-grid">
    <SleepScoreCard
      label="Last Night"
      score={latestScore}
      day={data.sleepRecords[0]?.day}
    />
    <SleepScoreCard
      label="30-Day Average"
      score={averageScore}
    />
  </section>

  <section class="history">
    <h2>Sleep History</h2>
    <SleepHistory records={data.sleepRecords} />
  </section>
</div>

<style>
  /* Same styles as profile page */
  .profile-container {
    max-width: 800px;
    margin: 0 auto;
    padding: 1rem;
  }

  header {
    margin-bottom: 2rem;
  }

  h1 {
    margin: 0;
  }

  h2 {
    margin-top: 2rem;
    margin-bottom: 1rem;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 1rem;
  }
</style>
```

## Acceptance Criteria
- [ ] Profile page shows user info
- [ ] Latest sleep score displayed prominently
- [ ] 30-day average calculated correctly
- [ ] Sleep history shows all synced records
- [ ] Scores are color-coded by quality
- [ ] Sync button allows manual refresh
- [ ] Logout button disconnects user
- [ ] Public profile shows same data (minus actions)

## Files Created
- `src/routes/profile/+page.svelte`
- `src/routes/profile/+page.server.ts`
- `src/routes/user/[id]/+page.svelte`
- `src/routes/user/[id]/+page.server.ts`
- `src/lib/components/SleepScoreCard.svelte`
- `src/lib/components/SleepHistory.svelte`
