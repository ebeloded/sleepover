# Task 05: Build Login/Registration Flow

## Objective
Create the user interface and server logic for logging in with an Oura API token.

## Steps

### 1. Create Login Page

`src/routes/login/+page.svelte`:
```svelte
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
```

### 2. Create Login Form Action

`src/routes/login/+page.server.ts`:
```typescript
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { validateOuraToken } from '$lib/server/oura';
import { createDb } from '$lib/server/db';
import { createSession } from '$lib/server/auth/session';
import { encryptToken } from '$lib/server/auth/encryption';

export const load: PageServerLoad = async ({ locals }) => {
  // Redirect if already logged in
  if (locals.user) {
    throw redirect(302, '/profile');
  }
};

export const actions: Actions = {
  default: async ({ request, platform, cookies }) => {
    const formData = await request.formData();
    const token = formData.get('token')?.toString().trim();
    const displayName = formData.get('displayName')?.toString().trim();

    // Validation
    if (!token) {
      return fail(400, { error: 'Oura token is required' });
    }

    if (!displayName || displayName.length < 2 || displayName.length > 30) {
      return fail(400, { error: 'Display name must be 2-30 characters' });
    }

    // Validate with Oura API
    const validation = await validateOuraToken(token);

    if (!validation.valid || !validation.user) {
      return fail(400, { error: validation.error || 'Invalid token' });
    }

    const db = createDb(platform!.env.DB);
    const kv = platform!.env.KV;
    const encryptionKey = platform!.env.ENCRYPTION_KEY;

    // Check if user exists, create if not
    let user = await db.getUserById(validation.user.id);

    if (!user) {
      await db.createUser(validation.user.id, displayName);
      user = await db.getUserById(validation.user.id);
    }

    // Store encrypted Oura token in KV
    const encryptedToken = await encryptToken(token, encryptionKey);
    await kv.put(`oura_token:${validation.user.id}`, encryptedToken);

    // Create session
    const sessionToken = await createSession(kv, {
      userId: validation.user.id,
    });

    // Set session cookie
    cookies.set('session', sessionToken, {
      path: '/',
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    throw redirect(302, '/profile');
  },
};
```

### 3. Create Auth Hook

`src/hooks.server.ts`:
```typescript
import type { Handle } from '@sveltejs/kit';
import { getSession } from '$lib/server/auth/session';
import { createDb } from '$lib/server/db';

export const handle: Handle = async ({ event, resolve }) => {
  const sessionToken = event.cookies.get('session');

  if (sessionToken && event.platform) {
    const session = await getSession(event.platform.env.KV, sessionToken);

    if (session) {
      const db = createDb(event.platform.env.DB);
      const user = await db.getUserById(session.userId);

      if (user) {
        event.locals.user = user;
        event.locals.sessionToken = sessionToken;
      }
    }
  }

  return resolve(event);
};
```

### 4. Update App Types

`src/app.d.ts`:
```typescript
/// <reference types="@cloudflare/workers-types" />

import type { User } from '$lib/server/db';

declare global {
  namespace App {
    interface Locals {
      user?: User;
      sessionToken?: string;
    }

    interface Platform {
      env: {
        DB: D1Database;
        KV: KVNamespace;
        ENCRYPTION_KEY: string;
      };
      context: {
        waitUntil(promise: Promise<unknown>): void;
      };
      caches: CacheStorage & { default: Cache };
    }
  }
}

export {};
```

### 5. Create Logout Action

`src/routes/logout/+page.server.ts`:
```typescript
import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { deleteSession } from '$lib/server/auth/session';

export const actions: Actions = {
  default: async ({ cookies, platform, locals }) => {
    if (locals.sessionToken && platform) {
      await deleteSession(platform.env.KV, locals.sessionToken);
    }

    cookies.delete('session', { path: '/' });
    throw redirect(302, '/');
  },
};
```

## Acceptance Criteria
- [ ] Login form validates input
- [ ] Oura token is validated against API
- [ ] New users are created in database
- [ ] Session cookie is set on successful login
- [ ] Hook populates user in locals
- [ ] Logout clears session

## Files Created/Modified
- `src/routes/login/+page.svelte`
- `src/routes/login/+page.server.ts`
- `src/routes/logout/+page.server.ts`
- `src/hooks.server.ts`
- `src/app.d.ts`
