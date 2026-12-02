"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getHealthStatus = void 0;
const config_1 = require("../../../core/config");
const database_1 = require("../../../core/database");
const getHealthStatus = async (_props) => {
    const cfg = (0, config_1.getConfig)();
    const mongoOk = await (0, database_1.pingMongo)();
    return {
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
    };
};
exports.getHealthStatus = getHealthStatus;
//# sourceMappingURL=crud.js.map