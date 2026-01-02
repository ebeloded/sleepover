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
