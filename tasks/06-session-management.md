# Task 06: Session Management with KV

## Objective
Implement secure session management using Cloudflare KV.

## Steps

### 1. Create Session Utilities

`src/lib/server/auth/session.ts`:
```typescript
export interface Session {
  userId: string;
  createdAt: number;
}

const SESSION_TTL = 60 * 60 * 24 * 7; // 7 days in seconds

/**
 * Generate a secure random session token
 */
function generateSessionToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Create a new session and store in KV
 */
export async function createSession(
  kv: KVNamespace,
  data: { userId: string }
): Promise<string> {
  const token = generateSessionToken();
  const session: Session = {
    userId: data.userId,
    createdAt: Date.now(),
  };

  await kv.put(`session:${token}`, JSON.stringify(session), {
    expirationTtl: SESSION_TTL,
  });

  return token;
}

/**
 * Get session data from KV
 */
export async function getSession(
  kv: KVNamespace,
  token: string
): Promise<Session | null> {
  if (!token || typeof token !== 'string') {
    return null;
  }

  const data = await kv.get(`session:${token}`);
  if (!data) {
    return null;
  }

  try {
    return JSON.parse(data) as Session;
  } catch {
    return null;
  }
}

/**
 * Delete a session from KV
 */
export async function deleteSession(kv: KVNamespace, token: string): Promise<void> {
  await kv.delete(`session:${token}`);
}

/**
 * Refresh session TTL (call on each request to extend session)
 */
export async function refreshSession(kv: KVNamespace, token: string): Promise<void> {
  const session = await getSession(kv, token);
  if (session) {
    await kv.put(`session:${token}`, JSON.stringify(session), {
      expirationTtl: SESSION_TTL,
    });
  }
}
```

### 2. Create Auth Guard Utility

`src/lib/server/auth/guard.ts`:
```typescript
import { redirect } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';

/**
 * Require authentication for a page/action
 * Use in +page.server.ts load function or form action
 */
export function requireAuth(event: RequestEvent) {
  if (!event.locals.user) {
    throw redirect(302, '/login');
  }
  return event.locals.user;
}

/**
 * Redirect authenticated users away from auth pages
 */
export function redirectIfAuthenticated(event: RequestEvent, to = '/profile') {
  if (event.locals.user) {
    throw redirect(302, to);
  }
}
```

### 3. Export Auth Module

`src/lib/server/auth/index.ts`:
```typescript
export { createSession, getSession, deleteSession, refreshSession } from './session';
export type { Session } from './session';
export { encryptToken, decryptToken } from './encryption';
export { requireAuth, redirectIfAuthenticated } from './guard';
```

### 4. Update Hooks to Refresh Sessions

`src/hooks.server.ts`:
```typescript
import type { Handle } from '@sveltejs/kit';
import { getSession, refreshSession } from '$lib/server/auth/session';
import { createDb } from '$lib/server/db';

export const handle: Handle = async ({ event, resolve }) => {
  const sessionToken = event.cookies.get('session');

  if (sessionToken && event.platform) {
    const kv = event.platform.env.KV;
    const session = await getSession(kv, sessionToken);

    if (session) {
      const db = createDb(event.platform.env.DB);
      const user = await db.getUserById(session.userId);

      if (user) {
        event.locals.user = user;
        event.locals.sessionToken = sessionToken;

        // Refresh session TTL on each request (extend expiry)
        event.platform.context.waitUntil(refreshSession(kv, sessionToken));
      } else {
        // User not found, clear invalid session
        event.cookies.delete('session', { path: '/' });
      }
    } else {
      // Session expired or invalid, clear cookie
      event.cookies.delete('session', { path: '/' });
    }
  }

  return resolve(event);
};
```

### 5. Create Session Type for Locals

Already done in `src/app.d.ts` in previous task.

## KV Key Patterns

| Key | Value | TTL |
|-----|-------|-----|
| `session:{token}` | `{"userId": "...", "createdAt": 123}` | 7 days |
| `oura_token:{userId}` | Encrypted Oura PAT | None |

## Security Considerations

1. **Session Token Generation**: Uses `crypto.getRandomValues()` for cryptographically secure tokens
2. **HttpOnly Cookies**: Session cookie is httpOnly, preventing XSS access
3. **Secure Flag**: Cookie only sent over HTTPS in production
4. **SameSite**: Lax setting prevents CSRF in most cases
5. **Session Expiry**: KV TTL ensures sessions auto-expire

## Acceptance Criteria
- [ ] Sessions are created with secure random tokens
- [ ] Sessions are stored in KV with TTL
- [ ] Session lookup populates user in locals
- [ ] Invalid sessions are cleaned up
- [ ] Session TTL is refreshed on each request
- [ ] requireAuth helper works for protected routes

## Files Created/Modified
- `src/lib/server/auth/session.ts`
- `src/lib/server/auth/guard.ts`
- `src/lib/server/auth/index.ts`
- `src/hooks.server.ts`
