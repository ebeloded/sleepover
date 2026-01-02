import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { validateOuraToken } from '$lib/server/oura';
import { createDb } from '$lib/server/db';
import { createSession } from '$lib/server/auth/session';
import { encryptToken } from '$lib/server/auth/encryption';
import { loginSchema } from '$lib/validation';

export const load: PageServerLoad = async ({ locals }) => {
  // Redirect if already logged in
  if (locals.user) {
    throw redirect(302, '/profile');
  }
};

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
