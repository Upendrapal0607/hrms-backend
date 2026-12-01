"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.healthCheck = void 0;
const config_1 = require("../../../core/config");
const database_1 = require("../../../core/database");
const healthCheck = async (_req, res) => {
    const cfg = (0, config_1.getConfig)();
    const mongoOk = await (0, database_1.pingMongo)();
    res.json({
        data: {
            status: mongoOk ? 'ok' : 'degraded',
            service: 'work-doo-backend',
            version: 'v1',
            environment: cfg.NODE_ENV,
            database: {
                type: 'mongodb',
                status: mongoOk ? 'connected' : 'disconnected',
            },
            aiEnabled: cfg.AI_ENABLED,
            timestamp: new Date().toISOString(),
        },
    });
};
exports.healthCheck = healthCheck;
exports.endpoint = {
    config: {
        method: 'GET',
        path: '/health',
    },
    handler: exports.healthCheck,
};
//# sourceMappingURL=check.js.map