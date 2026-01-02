<script lang="ts">
  let syncing = false;
  let result: { success: boolean; recordsUpdated?: number; error?: string } | null = null;

  async function sync(full = false) {
    syncing = true;
    result = null;

    try {
      const response = await fetch(`/api/sync${full ? '?full=true' : ''}`, {
        method: 'POST',
      });
      result = await response.json();
    } catch {
      result = { success: false, error: 'Network error' };
    } finally {
      syncing = false;
    }
  }
</script>

<div class="sync-container">
  <button on:click={() => sync()} disabled={syncing} class="btn btn-primary">
    {syncing ? 'Syncing...' : 'Sync Latest'}
  </button>

  <button on:click={() => sync(true)} disabled={syncing} class="btn btn-secondary">
    {syncing ? 'Syncing...' : 'Full Sync (30 days)'}
  </button>

  {#if result}
    {#if result.success}
      <span class="success">Updated {result.recordsUpdated} records</span>
    {:else}
      <span class="error">{result.error}</span>
    {/if}
  {/if}
</div>

<style>
  .sync-container {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
  }

  .success {
    color: var(--color-success);
    font-size: 0.875rem;
  }

  .error {
    color: var(--color-error);
    font-size: 0.875rem;
  }
</style>
