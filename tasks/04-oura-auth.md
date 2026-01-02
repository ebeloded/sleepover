# Task 04: Implement Oura Token Validation

## Objective
Create a service to validate Oura API tokens and extract user information.

## Steps

### 1. Create Oura API Client

`src/lib/server/oura/client.ts`:
```typescript
const OURA_API_BASE = 'https://api.ouraring.com/v2';

export interface OuraPersonalInfo {
  id: string;
  age: number;
  weight: number;
  height: number;
  biological_sex: string;
  email: string;
}

export interface OuraDailySleep {
  id: string;
  day: string;
  score: number;
  timestamp: string;
  contributors: {
    deep_sleep: number;
    efficiency: number;
    latency: number;
    rem_sleep: number;
    restfulness: number;
    timing: number;
    total_sleep: number;
  };
}

export interface OuraResponse<T> {
  data: T[];
  next_token: string | null;
}

export class OuraApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'OuraApiError';
  }
}

export function createOuraClient(token: string) {
  async function request<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(`${OURA_API_BASE}${endpoint}`);
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.set(key, value);
      });
    }

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new OuraApiError(401, 'Invalid or expired Oura token');
      }
      if (response.status === 429) {
        throw new OuraApiError(429, 'Rate limited by Oura API');
      }
      throw new OuraApiError(response.status, `Oura API error: ${response.statusText}`);
    }

    return response.json();
  }

  return {
    async getPersonalInfo(): Promise<OuraPersonalInfo> {
      return request<OuraPersonalInfo>('/usercollection/personal_info');
    },

    async getDailySleep(startDate: string, endDate: string): Promise<OuraDailySleep[]> {
      const allRecords: OuraDailySleep[] = [];
      let nextToken: string | null = null;

      do {
        const params: Record<string, string> = {
          start_date: startDate,
          end_date: endDate,
        };
        if (nextToken) {
          params.next_token = nextToken;
        }

        const response = await request<OuraResponse<OuraDailySleep>>(
          '/usercollection/daily_sleep',
          params
        );

        allRecords.push(...response.data);
        nextToken = response.next_token;
      } while (nextToken);

      return allRecords;
    },
  };
}

export type OuraClient = ReturnType<typeof createOuraClient>;
```

### 2. Create Token Validation Function

`src/lib/server/oura/validate.ts`:
```typescript
import { createOuraClient, OuraApiError, type OuraPersonalInfo } from './client';

export interface TokenValidationResult {
  valid: boolean;
  user?: OuraPersonalInfo;
  error?: string;
}

export async function validateOuraToken(token: string): Promise<TokenValidationResult> {
  if (!token || token.trim().length === 0) {
    return { valid: false, error: 'Token is required' };
  }

  // Basic format check (Oura PATs are uppercase alphanumeric, ~32 chars)
  if (!/^[A-Z0-9]{20,40}$/.test(token.trim())) {
    return { valid: false, error: 'Invalid token format' };
  }

  try {
    const client = createOuraClient(token.trim());
    const user = await client.getPersonalInfo();

    if (!user.id) {
      return { valid: false, error: 'Could not retrieve user information' };
    }

    return { valid: true, user };
  } catch (error) {
    if (error instanceof OuraApiError) {
      if (error.status === 401) {
        return { valid: false, error: 'Invalid or expired token' };
      }
      if (error.status === 429) {
        return { valid: false, error: 'Too many requests. Please try again later.' };
      }
      return { valid: false, error: error.message };
    }

    console.error('Token validation error:', error);
    return { valid: false, error: 'Failed to validate token' };
  }
}
```

### 3. Create Token Encryption Utilities

`src/lib/server/auth/encryption.ts`:
```typescript
// Simple encryption for storing Oura tokens in KV
// Uses Web Crypto API available in Cloudflare Workers

export async function encryptToken(token: string, key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(token);

  // Derive key from secret
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(key),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );

  const cryptoKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode('sleepover-salt'),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  // Generate IV
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // Encrypt
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    cryptoKey,
    data
  );

  // Combine IV + encrypted data and base64 encode
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);

  return btoa(String.fromCharCode(...combined));
}

export async function decryptToken(encryptedToken: string, key: string): Promise<string> {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  // Decode base64
  const combined = Uint8Array.from(atob(encryptedToken), (c) => c.charCodeAt(0));

  // Extract IV and data
  const iv = combined.slice(0, 12);
  const data = combined.slice(12);

  // Derive key
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(key),
    { name: 'PBKDF2' },
    false,
    ['deriveBits', 'deriveKey']
  );

  const cryptoKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode('sleepover-salt'),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  // Decrypt
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    cryptoKey,
    data
  );

  return decoder.decode(decrypted);
}
```

### 4. Export Module

`src/lib/server/oura/index.ts`:
```typescript
export { createOuraClient, OuraApiError } from './client';
export type { OuraClient, OuraPersonalInfo, OuraDailySleep } from './client';
export { validateOuraToken } from './validate';
export type { TokenValidationResult } from './validate';
```

## Acceptance Criteria
- [ ] Oura client can fetch personal info
- [ ] Oura client can fetch sleep data with pagination
- [ ] Token validation returns clear success/error states
- [ ] Token encryption/decryption works correctly
- [ ] Proper error handling for API failures

## Files Created
- `src/lib/server/oura/client.ts`
- `src/lib/server/oura/validate.ts`
- `src/lib/server/oura/index.ts`
- `src/lib/server/auth/encryption.ts`
