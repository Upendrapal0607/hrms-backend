import { z } from 'zod';

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    CORS_ORIGIN: z.string().default('http://localhost:5173'),
    MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
    JWT_ACCESS_SECRET: z
        .string()
        .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters')
        .default('workdoo-dev-access-secret-key-min-32-chars!!'),
    JWT_REFRESH_SECRET: z
        .string()
        .min(32, 'JWT_REFRESH_SECRET must be at least 32 characters')
        .default('workdoo-dev-refresh-secret-key-min-32-chars!'),
    JWT_ACCESS_TTL: z.string().default('15m'),
    JWT_REFRESH_TTL: z.string().default('7d'),
    ENCRYPTION_KEY: z
        .string()
        .min(32, 'ENCRYPTION_KEY must be at least 32 characters')
        .default('workdoo-dev-encryption-key-32-chars!'),
    STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
    STORAGE_LOCAL_PATH: z.string().default('./uploads'),
    MAX_UPLOAD_SIZE_BYTES: z.coerce
        .number()
        .int()
        .positive()
        .default(5 * 1024 * 1024),
    AI_ENABLED: z
        .string()
        .optional()
        .transform((v) => v === 'true'),
    AI_PROVIDER: z.string().default('openai'),
    AI_API_KEY: z.string().default(''),
    AI_MODEL: z.string().default(''),
    AI_BASE_URL: z.string().default(''),
});

export type AppConfig = z.infer<typeof envSchema>;

let cachedConfig: AppConfig | null = null;

export function getConfig(): AppConfig {
    if (cachedConfig) {
        return cachedConfig;
    }
    const parsed = envSchema.safeParse(process.env);
    if (!parsed.success) {
        const details = parsed.error.issues.map((i) => `  - ${i.path.join('.') || 'env'}: ${i.message}`).join('\n');
        throw new Error(`[Config] Environment validation failed:\n${details}`);
    }
    cachedConfig = parsed.data;
    return cachedConfig;
}

export function resetConfigCache(): void {
    cachedConfig = null;
}
