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
  <button on:click={() => sync()} disabled={syncing}>
    {syncing ? 'Syncing...' : 'Sync Latest'}
  </button>

  <button on:click={() => sync(true)} disabled={syncing} class="secondary">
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

  button {
    padding: 0.5rem 1rem;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    background: #0066cc;
    color: white;
  }

  button:disabled {
    background: #ccc;
    cursor: not-allowed;
  }

  button.secondary {
    background: #666;
  }

  .success {
    color: #080;
    font-size: 0.875rem;
  }

  .error {
    color: #c00;
    font-size: 0.875rem;
  }
</style>
