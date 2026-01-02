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
