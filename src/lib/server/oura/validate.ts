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
