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
