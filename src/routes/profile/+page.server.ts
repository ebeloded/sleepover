import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { requireAuth } from '$lib/server/auth/guard';
import { createDb } from '$lib/server/db';
import { syncUserSleepData } from '$lib/server/oura/sync';

export const load: PageServerLoad = async (event) => {
  const user = requireAuth(event);

  if (!event.platform) {
    throw error(500, 'Platform not available');
  }

  const db = createDb(event.platform.env.DB);

  // Trigger background sync on page load
  event.platform.context.waitUntil(
    syncUserSleepData(
      db,
      event.platform.env.KV,
      event.platform.env.ENCRYPTION_KEY,
      user.id
    ).catch((err) => {
      console.error('Background sync failed:', err);
    })
  );

  const sleepRecords = await db.getUserSleepRecords(user.id, 30);

  return {
    user,
    sleepRecords,
  };
};
