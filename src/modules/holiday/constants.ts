import { z } from 'zod';

export const MODEL = 'Holiday';
export const COLLECTION = 'holidays';

export const holidayBodySchema = z.object({
    name: z.string().trim().min(1, 'Holiday name is required'),
    holidayDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
    type: z.enum(['NATIONAL', 'REGIONAL', 'OPTIONAL']).default('NATIONAL'),
    isPublished: z.boolean().default(true),
});
