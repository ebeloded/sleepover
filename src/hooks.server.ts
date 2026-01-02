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
