import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createDb } from '$lib/server/db';
import { syncUserSleepData } from '$lib/server/oura/sync';

export const POST: RequestHandler = async ({ locals, platform, url }) => {
  if (!locals.user || !platform) {
    return json({ error: 'Unauthorized' }, { status: 401 });
  }

  const fullSync = url.searchParams.get('full') === 'true';

  const db = createDb(platform.env.DB);
  const result = await syncUserSleepData(
    db,
    platform.env.KV,
    platform.env.ENCRYPTION_KEY,
    locals.user.id,
    { fullSync }
  );

  if (!result.success) {
    return json({ error: result.error }, { status: 500 });
  }

  return json({
    success: true,
    recordsUpdated: result.recordsUpdated,
  });
};
