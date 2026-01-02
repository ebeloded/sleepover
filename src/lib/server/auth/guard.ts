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
