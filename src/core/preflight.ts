import { getConfig } from './config';
import { connectMongo, pingMongo } from './database';
import { logger } from './logger';

/**
 * Two-phase startup validation (inspired by webapp-node/src/core/preflight.ts):
 * 1. Synchronous environment validation
 * 2. Asynchronous MongoDB connectivity ping
 */
export async function runPreflight(): Promise<void> {
    const cfg = getConfig();
    if (cfg.NODE_ENV === 'production') {
        if (cfg.JWT_ACCESS_SECRET.includes('workdoo-dev-') || cfg.JWT_REFRESH_SECRET.includes('workdoo-dev-')) {
            throw new Error('[Preflight] Default dev JWT secrets are forbidden in production');
        }
    }

    await connectMongo();
    const ok = await pingMongo();
    if (!ok) {
        throw new Error('[Preflight] MongoDB ping failed');
    }
    logger.info('Preflight', 'Environment and MongoDB connectivity checks passed');
}
