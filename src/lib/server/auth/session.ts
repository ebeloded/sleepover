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
