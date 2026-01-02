import { error } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';

export function requirePlatform(event: RequestEvent) {
  if (!event.platform) {
    throw error(500, 'Server configuration error');
  }
  return event.platform;
}
