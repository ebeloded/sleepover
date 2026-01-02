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
    if (s >= 85) return '#4ade80';
    if (s >= 70) return '#facc15';
    if (s >= 50) return '#fb923c';
    return '#f87171';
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
  <header class="hero card">
    <div class="hero-content">
      <div class="hero-title">
        <span class="moon">🌙</span>
        <h1>Sleepover</h1>
      </div>
      <p class="tagline">Compete on sleep quality with your Oura Ring</p>

      <nav class="hero-actions">
        {#if data.user}
          <a href="/profile" class="btn btn-secondary">My Profile</a>
        {:else}
          <a href="/login" class="btn btn-primary">Connect Oura Ring</a>
        {/if}
      </nav>
    </div>
  </header>

  <section class="leaderboard-section card">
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
  .hero {
    position: relative;
    text-align: center;
    margin-bottom: 2rem;
    overflow: hidden;
  }

  .hero::after {
    content: '';
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at top, rgba(122, 215, 255, 0.25), transparent 55%);
    opacity: 0.7;
    pointer-events: none;
  }

  .hero-content {
    position: relative;
    z-index: 1;
  }

  .hero-title {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.4rem;
  }

  .moon {
    font-size: 2rem;
    filter: drop-shadow(0 0 12px rgba(122, 215, 255, 0.5));
  }

  h1 {
    margin-bottom: 0.15rem;
  }

  .tagline {
    margin-bottom: 1.5rem;
  }

  .hero-actions {
    display: flex;
    justify-content: center;
    gap: var(--space-md);
    flex-wrap: wrap;
  }

  .leaderboard-section h2 {
    margin-bottom: 1rem;
  }

  .your-rank {
    background: rgba(122, 215, 255, 0.12);
    border: 1px solid rgba(122, 215, 255, 0.3);
    padding: 0.75rem 1rem;
    border-radius: var(--radius-md);
    margin-bottom: 1rem;
    color: var(--color-text);
  }

  .empty {
    text-align: center;
    padding: 2rem;
    color: var(--color-text-muted);
  }

  .leaderboard {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .leaderboard-entry {
    display: grid;
    grid-template-columns: 70px 1fr 80px;
    gap: 1rem;
    align-items: center;
    padding: 1rem 1.25rem;
    background: rgba(12, 18, 34, 0.7);
    border: 1px solid rgba(148, 163, 184, 0.15);
    border-radius: var(--radius-md);
    text-decoration: none;
    color: inherit;
    transition: background 0.2s, transform 0.2s, border-color 0.2s;
  }

  .leaderboard-entry:hover {
    background: rgba(24, 35, 62, 0.85);
    transform: translateY(-1px);
    border-color: rgba(122, 215, 255, 0.4);
  }

  .leaderboard-entry.is-user {
    background: rgba(122, 215, 255, 0.12);
    border-color: rgba(122, 215, 255, 0.35);
  }

  .rank {
    font-size: 1.1rem;
    font-weight: 600;
    color: var(--color-text-muted);
  }

  .name {
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .you-badge {
    font-size: 0.7rem;
    background: rgba(246, 193, 119, 0.2);
    color: var(--color-accent);
    padding: 0.2rem 0.5rem;
    border-radius: var(--radius-full);
    border: 1px solid rgba(246, 193, 119, 0.4);
    font-weight: 600;
  }

  .score {
    font-size: 1.6rem;
    font-weight: 700;
    text-align: right;
  }

  @media (max-width: 640px) {
    .leaderboard-entry {
      grid-template-columns: 60px 1fr 60px;
      padding: 0.85rem 1rem;
    }
  }
</style>
