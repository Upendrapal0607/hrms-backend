"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const config_1 = require("./core/config");
const database_1 = require("./core/database");
const migrate_1 = require("./core/database/migrate");
const logger_1 = require("./core/logger");
const preflight_1 = require("./core/preflight");
const server_1 = require("./core/server");
const endpoints_1 = __importDefault(require("./modules/endpoints"));
const models_1 = __importDefault(require("./modules/models"));
async function bootstrap() {
    const cfg = (0, config_1.getConfig)();
    (0, models_1.default)();
    await (0, preflight_1.runPreflight)();
    await (0, migrate_1.runMigrations)();
    const app = (0, server_1.createApp)(endpoints_1.default);
    const server = app.listen(cfg.PORT, () => {
        logger_1.logger.info('Bootstrap', `WorkDoo HRMS API listening on http://localhost:${cfg.PORT}/api/v1`);
    });
    (0, server_1.shutdown)(() => {
        server.close((closeErr) => {
            if (closeErr) {
                logger_1.logger.error('Shutdown', 'HTTP server close error', closeErr);
            }
            (0, database_1.disconnectMongo)()
                .catch((err) => logger_1.logger.error('Shutdown', 'Mongo disconnect error', err))
                .finally(() => process.exit(0));
        });
    });
}
bootstrap().catch((err) => {
    logger_1.logger.error('Bootstrap', 'Fatal startup failure', err);
    process.exit(1);
});
//# sourceMappingURL=app.js.map