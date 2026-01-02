import { z } from 'zod';

export const loginSchema = z.object({
  token: z
    .string()
    .min(1, 'Token is required')
    .regex(/^[A-Z0-9]{20,40}$/, 'Invalid token format'),
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(30, 'Display name must be at most 30 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Only letters, numbers, underscores, and hyphens allowed'),
});

export type LoginInput = z.infer<typeof loginSchema>;
