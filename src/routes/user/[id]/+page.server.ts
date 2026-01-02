import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { createDb } from '$lib/server/db';

export const load: PageServerLoad = async ({ params, platform }) => {
  if (!platform) {
    throw error(500, 'Platform not available');
  }

  const db = createDb(platform.env.DB);
  const user = await db.getUserById(params.id);

  if (!user) {
    throw error(404, 'User not found');
  }

  const sleepRecords = await db.getUserSleepRecords(params.id, 30);

  return {
    user,
    sleepRecords,
  };
};
