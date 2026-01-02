<script lang="ts">
  import type { SleepRecord } from '$lib/server/db';

  export let records: SleepRecord[];

  function getScoreColor(s: number): string {
    if (s >= 85) return '#4ade80';
    if (s >= 70) return '#facc15';
    if (s >= 50) return '#fb923c';
    return '#f87171';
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
          ></div>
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
    color: var(--color-text-muted);
    font-style: italic;
  }

  .history-list {
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
  }

  .history-item {
    display: grid;
    grid-template-columns: 130px 1fr 55px;
    gap: 1rem;
    align-items: center;
    padding: 0.75rem 1rem;
    background: rgba(10, 16, 30, 0.7);
    border-radius: var(--radius-md);
    border: 1px solid rgba(148, 163, 184, 0.12);
  }

  .day {
    font-size: 0.85rem;
    color: var(--color-text-muted);
  }

  .score-bar {
    height: 8px;
    background: rgba(148, 163, 184, 0.12);
    border-radius: 999px;
    overflow: hidden;
  }

  .score-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.3s ease;
    box-shadow: 0 0 12px rgba(122, 215, 255, 0.25);
  }

  .score {
    font-weight: 600;
    text-align: right;
  }

  @media (max-width: 640px) {
    .history-item {
      grid-template-columns: 1fr;
      gap: 0.5rem;
    }

    .score {
      text-align: left;
    }
  }
</style>
