"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runPreflight = runPreflight;
const config_1 = require("./config");
const database_1 = require("./database");
const logger_1 = require("./logger");
/**
 * Two-phase startup validation (inspired by webapp-node/src/core/preflight.ts):
 * 1. Synchronous environment validation
 * 2. Asynchronous MongoDB connectivity ping
 */
async function runPreflight() {
    const cfg = (0, config_1.getConfig)();
    if (cfg.NODE_ENV === 'production') {
        if (cfg.JWT_ACCESS_SECRET.includes('workdoo-dev-') || cfg.JWT_REFRESH_SECRET.includes('workdoo-dev-')) {
            throw new Error('[Preflight] Default dev JWT secrets are forbidden in production');
        }
    }
    await (0, database_1.connectMongo)();
    const ok = await (0, database_1.pingMongo)();
    if (!ok) {
        throw new Error('[Preflight] MongoDB ping failed');
    }
    logger_1.logger.info('Preflight', 'Environment and MongoDB connectivity checks passed');
}
//# sourceMappingURL=preflight.js.map