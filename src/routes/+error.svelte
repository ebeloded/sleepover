<script lang="ts">
  import { page } from '$app/stores';
</script>

<svelte:head>
  <title>Error - Sleepover</title>
</svelte:head>

<div class="error-container card">
  <h1>{$page.status}</h1>
  <p>{$page.error?.message || 'Something went wrong'}</p>
  <a href="/" class="btn btn-primary">Go Home</a>
</div>

<style>
  .error-container {
    text-align: center;
    padding: var(--space-2xl);
    max-width: 500px;
    margin: var(--space-2xl) auto;
  }

  h1 {
    font-size: 4rem;
    color: var(--color-text-muted);
    margin-bottom: var(--space-sm);
  }

  p {
    color: var(--color-text-secondary);
    margin-bottom: var(--space-xl);
  }
</style>
