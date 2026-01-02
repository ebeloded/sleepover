<script lang="ts">
  import { enhance } from '$app/forms';
  import type { ActionData } from './$types';

  export let form: ActionData;

  let loading = false;
</script>

<svelte:head>
  <title>Login - Sleepover</title>
</svelte:head>

<div class="login-container">
  <h1>Join Sleepover</h1>
  <p>Connect your Oura Ring to compete with others on sleep quality.</p>

  <form
    method="POST"
    use:enhance={() => {
      loading = true;
      return async ({ update }) => {
        loading = false;
        await update();
      };
    }}
  >
    <div class="form-group">
      <label for="token">Oura Personal Access Token</label>
      <input
        type="password"
        id="token"
        name="token"
        placeholder="XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
        required
        disabled={loading}
      />
      <small>
        Get your token from
        <a href="https://cloud.ouraring.com/personal-access-tokens" target="_blank" rel="noopener">
          cloud.ouraring.com
        </a>
      </small>
    </div>

    <div class="form-group">
      <label for="displayName">Display Name</label>
      <input
        type="text"
        id="displayName"
        name="displayName"
        placeholder="SleepChamp"
        required
        minlength="2"
        maxlength="30"
        disabled={loading}
      />
      <small>This will be shown on the leaderboard</small>
    </div>

    {#if form?.error}
      <div class="error">{form.error}</div>
    {/if}

    <button type="submit" disabled={loading}>
      {loading ? 'Connecting...' : 'Connect Oura Ring'}
    </button>
  </form>
</div>

<style>
  .login-container {
    max-width: 400px;
    margin: 2rem auto;
    padding: 2rem;
  }

  h1 {
    margin-bottom: 0.5rem;
  }

  p {
    color: #666;
    margin-bottom: 2rem;
  }

  .form-group {
    margin-bottom: 1.5rem;
  }

  label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 500;
  }

  input {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 1rem;
  }

  input:disabled {
    background: #f5f5f5;
  }

  small {
    display: block;
    margin-top: 0.25rem;
    color: #888;
  }

  small a {
    color: #0066cc;
  }

  .error {
    padding: 0.75rem;
    background: #fee;
    border: 1px solid #fcc;
    border-radius: 4px;
    color: #c00;
    margin-bottom: 1rem;
  }

  button {
    width: 100%;
    padding: 0.75rem;
    background: #0066cc;
    color: white;
    border: none;
    border-radius: 4px;
    font-size: 1rem;
    cursor: pointer;
  }

  button:disabled {
    background: #ccc;
    cursor: not-allowed;
  }

  button:hover:not(:disabled) {
    background: #0055aa;
  }
</style>
