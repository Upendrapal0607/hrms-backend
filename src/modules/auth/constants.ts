import { z } from 'zod';

export const loginBodySchema = z.object({
    identifier: z.string().trim().min(1, 'Enter your employee ID or email.'),
    password: z.string().min(1, 'Enter your password.'),
});

export const refreshBodySchema = z.object({
    refreshToken: z.string().min(1, 'Refresh token is required'),
});
