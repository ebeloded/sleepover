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
