"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConfig = getConfig;
exports.resetConfigCache = resetConfigCache;
const zod_1 = require("zod");
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(['development', 'test', 'production']).default('development'),
    PORT: zod_1.z.coerce.number().int().min(1).max(65535).default(4000),
    CORS_ORIGIN: zod_1.z.string().default('http://localhost:5173'),
    MONGODB_URI: zod_1.z.string().min(1, 'MONGODB_URI is required'),
    JWT_ACCESS_SECRET: zod_1.z
        .string()
        .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters')
        .default('workdoo-dev-access-secret-key-min-32-chars!!'),
    JWT_REFRESH_SECRET: zod_1.z
        .string()
        .min(32, 'JWT_REFRESH_SECRET must be at least 32 characters')
        .default('workdoo-dev-refresh-secret-key-min-32-chars!'),
    JWT_ACCESS_TTL: zod_1.z.string().default('15m'),
    JWT_REFRESH_TTL: zod_1.z.string().default('7d'),
    ENCRYPTION_KEY: zod_1.z
        .string()
        .min(32, 'ENCRYPTION_KEY must be at least 32 characters')
        .default('workdoo-dev-encryption-key-32-chars!'),
    STORAGE_DRIVER: zod_1.z.enum(['local', 's3']).default('local'),
    STORAGE_LOCAL_PATH: zod_1.z.string().default('./uploads'),
    MAX_UPLOAD_SIZE_BYTES: zod_1.z.coerce
        .number()
        .int()
        .positive()
        .default(5 * 1024 * 1024),
    AI_ENABLED: zod_1.z
        .string()
        .optional()
        .transform((v) => v === 'true'),
    AI_PROVIDER: zod_1.z.string().default('openai'),
    AI_API_KEY: zod_1.z.string().default(''),
    AI_MODEL: zod_1.z.string().default(''),
    AI_BASE_URL: zod_1.z.string().default(''),
});
let cachedConfig = null;
function getConfig() {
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
function resetConfigCache() {
    cachedConfig = null;
}
//# sourceMappingURL=config.js.map