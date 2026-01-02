<script lang="ts">
  import { enhance } from '$app/forms';
  import type { ActionData } from './$types';

  export let form: ActionData;

  let loading = false;
</script>

<svelte:head>
  <title>Login - Sleepover</title>
</svelte:head>

<div class="login-container card">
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
      <label for="token" class="form-label">Oura Personal Access Token</label>
      <input
        type="password"
        id="token"
        name="token"
        placeholder="XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
        required
        disabled={loading}
        class="form-input"
      />
      <small class="form-hint">
        Get your token from
        <a href="https://cloud.ouraring.com/personal-access-tokens" target="_blank" rel="noopener">
          cloud.ouraring.com
        </a>
      </small>
    </div>

    <div class="form-group">
      <label for="displayName" class="form-label">Display Name</label>
      <input
        type="text"
        id="displayName"
        name="displayName"
        placeholder="SleepChamp"
        required
        minlength="2"
        maxlength="30"
        disabled={loading}
        class="form-input"
      />
      <small class="form-hint">This will be shown on the leaderboard</small>
    </div>

    {#if form?.error}
      <div class="form-error">{form.error}</div>
    {/if}

    <button type="submit" disabled={loading} class="btn btn-primary btn-block">
      {loading ? 'Connecting...' : 'Connect Oura Ring'}
    </button>
  </form>
</div>

<style>
  .login-container {
    max-width: 460px;
    margin: 2.5rem auto;
  }

  h1 {
    margin-bottom: 0.5rem;
  }

  p {
    margin-bottom: 2rem;
  }
</style>
