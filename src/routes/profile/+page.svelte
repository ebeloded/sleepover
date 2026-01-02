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
  <header class="page-header card">
    <div>
      <p class="eyebrow">Good evening</p>
      <h1>Welcome, {data.user.display_name}</h1>
    </div>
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

  <section class="history panel">
    <h2>Sleep History</h2>
    <SleepHistory records={data.sleepRecords} />
  </section>

  <section class="actions">
    <form action="/logout" method="POST">
      <button type="submit" class="btn btn-danger">Disconnect Oura</button>
    </form>
  </section>
</div>

<style>
  .profile-container {
    max-width: 800px;
    margin: 0 auto;
    padding: 1rem;
  }

  .page-header {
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

  .eyebrow {
    text-transform: uppercase;
    letter-spacing: 0.2em;
    font-size: 0.75rem;
    color: var(--color-text-muted);
    margin-bottom: 0.35rem;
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
    background: rgba(12, 18, 34, 0.7);
    padding: 1.5rem;
    border-radius: var(--radius-md);
    border: 1px solid rgba(148, 163, 184, 0.15);
    text-align: center;
  }

  .stat-card .label {
    display: block;
    font-size: 0.875rem;
    color: var(--color-text-muted);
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
    border-top: 1px solid var(--color-border);
  }
</style>
