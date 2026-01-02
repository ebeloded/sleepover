<script lang="ts">
  import type { PageData } from './$types';

  let { data }: { data: PageData } = $props();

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
