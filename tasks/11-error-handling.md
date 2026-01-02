# Task 11: Error Handling and Edge Cases

## Objective
Implement comprehensive error handling throughout the application.

## Steps

### 1. Create Error Page

`src/routes/+error.svelte`:
```svelte
<script lang="ts">
  import { page } from '$app/stores';
</script>

<svelte:head>
  <title>Error - Sleepover</title>
</svelte:head>

<div class="error-container">
  <h1>{$page.status}</h1>
  <p>{$page.error?.message || 'Something went wrong'}</p>
  <a href="/" class="btn btn-primary">Go Home</a>
</div>

<style>
  .error-container {
    text-align: center;
    padding: var(--space-2xl);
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
```

### 2. Create Not Found Page

`src/routes/+layout.ts`:
```typescript
export const prerender = false;
```

### 3. Handle Oura API Errors

Update `src/lib/server/oura/client.ts`:
```typescript
export class OuraApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public retryable: boolean = false
  ) {
    super(message);
    this.name = 'OuraApiError';
  }
}

// In request function:
if (!response.ok) {
  if (response.status === 401) {
    throw new OuraApiError(401, 'Invalid or expired Oura token', false);
  }
  if (response.status === 429) {
    throw new OuraApiError(429, 'Rate limited. Please try again later.', true);
  }
  if (response.status >= 500) {
    throw new OuraApiError(response.status, 'Oura service temporarily unavailable', true);
  }
  throw new OuraApiError(response.status, `Oura API error: ${response.statusText}`, false);
}
```

### 4. Handle Token Expiration

Update `src/lib/server/oura/sync.ts`:
```typescript
export async function syncUserSleepData(
  db: Database,
  kv: KVNamespace,
  encryptionKey: string,
  userId: string,
  options: { fullSync?: boolean } = {}
): Promise<SyncResult> {
  try {
    // ... existing code ...
  } catch (error) {
    if (error instanceof OuraApiError) {
      if (error.status === 401) {
        // Token expired or revoked - clear it
        await kv.delete(`oura_token:${userId}`);
        return {
          success: false,
          recordsUpdated: 0,
          error: 'Your Oura connection has expired. Please reconnect.',
          tokenExpired: true,
        };
      }
      if (error.retryable) {
        return {
          success: false,
          recordsUpdated: 0,
          error: error.message,
          retryable: true,
        };
      }
    }

    console.error('Sync error:', error);
    return {
      success: false,
      recordsUpdated: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
```

### 5. Handle No Data Cases

Update components to handle empty states gracefully:

`src/lib/components/SleepHistory.svelte`:
```svelte
{#if records.length === 0}
  <div class="empty-state">
    <p>No sleep data yet.</p>
    <p class="hint">
      Sleep data usually appears the morning after wearing your Oura ring to bed.
    </p>
  </div>
{:else}
  <!-- existing list -->
{/if}
```

### 6. Validate Input with Zod

`src/lib/validation.ts`:
```typescript
import { z } from 'zod';

export const loginSchema = z.object({
  token: z
    .string()
    .min(1, 'Token is required')
    .regex(/^[A-Z0-9]{20,40}$/, 'Invalid token format'),
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(30, 'Display name must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Only letters, numbers, underscores, and hyphens allowed'),
});

export type LoginInput = z.infer<typeof loginSchema>;
```

Update `src/routes/login/+page.server.ts`:
```typescript
import { loginSchema } from '$lib/validation';

export const actions: Actions = {
  default: async ({ request, platform, cookies }) => {
    const formData = await request.formData();

    const result = loginSchema.safeParse({
      token: formData.get('token'),
      displayName: formData.get('displayName'),
    });

    if (!result.success) {
      const errors = result.error.flatten().fieldErrors;
      return fail(400, {
        error: errors.token?.[0] || errors.displayName?.[0] || 'Invalid input',
      });
    }

    const { token, displayName } = result.data;
    // ... rest of login logic
  },
};
```

### 7. Handle Platform Not Available

Create helper for platform checks:

`src/lib/server/platform.ts`:
```typescript
import { error } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';

export function requirePlatform(event: RequestEvent) {
  if (!event.platform) {
    throw error(500, 'Server configuration error');
  }
  return event.platform;
}
```

### 8. Rate Limiting on Login

`src/lib/server/auth/rateLimit.ts`:
```typescript
const LOGIN_ATTEMPTS_LIMIT = 5;
const LOGIN_WINDOW_SECONDS = 300; // 5 minutes

export async function checkLoginRateLimit(
  kv: KVNamespace,
  ip: string
): Promise<{ allowed: boolean; remaining: number }> {
  const key = `login_attempts:${ip}`;
  const current = await kv.get(key);
  const attempts = current ? parseInt(current, 10) : 0;

  if (attempts >= LOGIN_ATTEMPTS_LIMIT) {
    return { allowed: false, remaining: 0 };
  }

  return { allowed: true, remaining: LOGIN_ATTEMPTS_LIMIT - attempts };
}

export async function recordLoginAttempt(
  kv: KVNamespace,
  ip: string
): Promise<void> {
  const key = `login_attempts:${ip}`;
  const current = await kv.get(key);
  const attempts = current ? parseInt(current, 10) + 1 : 1;

  await kv.put(key, attempts.toString(), {
    expirationTtl: LOGIN_WINDOW_SECONDS,
  });
}
```

### 9. Logging for Debugging

`src/lib/server/logger.ts`:
```typescript
type LogLevel = 'debug' | 'info' | 'warn' | 'error';

function log(level: LogLevel, message: string, data?: Record<string, unknown>) {
  const timestamp = new Date().toISOString();
  const entry = {
    timestamp,
    level,
    message,
    ...data,
  };

  if (level === 'error') {
    console.error(JSON.stringify(entry));
  } else if (level === 'warn') {
    console.warn(JSON.stringify(entry));
  } else {
    console.log(JSON.stringify(entry));
  }
}

export const logger = {
  debug: (msg: string, data?: Record<string, unknown>) => log('debug', msg, data),
  info: (msg: string, data?: Record<string, unknown>) => log('info', msg, data),
  warn: (msg: string, data?: Record<string, unknown>) => log('warn', msg, data),
  error: (msg: string, data?: Record<string, unknown>) => log('error', msg, data),
};
```

## Edge Cases to Handle

| Scenario | Handling |
|----------|----------|
| Invalid Oura token | Clear error message, don't store |
| Token expires | Prompt to reconnect |
| No sleep data | Show helpful empty state |
| Oura API down | Show retry option, use cached data |
| Rate limited | Show wait message |
| Invalid display name | Validate before submission |
| User not found | 404 page |
| Duplicate display name | Allow (not unique constraint) |
| Missing platform bindings | 500 with dev-friendly message |

## Acceptance Criteria
- [ ] Custom error pages (404, 500)
- [ ] Oura API errors handled gracefully
- [ ] Token expiration detected and handled
- [ ] Empty states show helpful messages
- [ ] Input validation with clear errors
- [ ] Rate limiting on login attempts
- [ ] Structured logging for debugging

## Files Created/Modified
- `src/routes/+error.svelte`
- `src/lib/validation.ts`
- `src/lib/server/platform.ts`
- `src/lib/server/auth/rateLimit.ts`
- `src/lib/server/logger.ts`
- `src/lib/server/oura/client.ts`
- `src/lib/server/oura/sync.ts`
- `src/routes/login/+page.server.ts`
