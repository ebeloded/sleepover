const LOGIN_ATTEMPTS_LIMIT = 5;
const LOGIN_WINDOW_SECONDS = 300; // 5 minutes

export async function checkLoginRateLimit(
  kv: KVNamespace,
  ip: string
): Promise<{ allowed: boolean; remaining: number }> {
  const key = `login_attempts:${ip}`;
  const current = await kv.get(key);
  const attempts = current ? parseInt(current, 10) : 0;

  if (attempts >= LOGIN_ATTEMPTS_LIMIT) {
    return { allowed: false, remaining: 0 };
  }

  return { allowed: true, remaining: LOGIN_ATTEMPTS_LIMIT - attempts };
}

export async function recordLoginAttempt(kv: KVNamespace, ip: string): Promise<void> {
  const key = `login_attempts:${ip}`;
  const current = await kv.get(key);
  const attempts = current ? parseInt(current, 10) + 1 : 1;

  await kv.put(key, attempts.toString(), {
    expirationTtl: LOGIN_WINDOW_SECONDS,
  });
}
