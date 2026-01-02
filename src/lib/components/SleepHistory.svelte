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
