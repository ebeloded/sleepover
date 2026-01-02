<script lang="ts">
  export let label: string;
  export let score: number | null;
  export let day: string | undefined = undefined;

  function getScoreColor(s: number): string {
    if (s >= 85) return '#4ade80'; // green
    if (s >= 70) return '#facc15'; // yellow
    if (s >= 50) return '#fb923c'; // orange
    return '#f87171'; // red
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
    background: rgba(12, 18, 34, 0.7);
    padding: 1.6rem;
    border-radius: var(--radius-md);
    border: 1px solid rgba(148, 163, 184, 0.15);
    text-align: center;
    min-height: 140px;
  }

  .label {
    display: block;
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--color-text-muted);
    margin-bottom: 0.75rem;
  }

  .score {
    display: block;
    font-size: 3rem;
    font-weight: 700;
    line-height: 1;
    text-shadow: 0 0 18px rgba(122, 215, 255, 0.2);
  }

  .day {
    display: block;
    font-size: 0.75rem;
    color: var(--color-text-muted);
    margin-top: 0.35rem;
  }

  .no-data {
    display: block;
    font-size: 1.4rem;
    color: var(--color-text-muted);
  }
</style>
