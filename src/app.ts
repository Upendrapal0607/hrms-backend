import 'dotenv/config';
import { getConfig } from './core/config';
import { disconnectMongo } from './core/database';
import { runMigrations } from './core/database/migrate';
import { logger } from './core/logger';
import { runPreflight } from './core/preflight';
import { createApp, shutdown } from './core/server';
import endpoints from './modules/endpoints';
import registerModels from './modules/models';

async function bootstrap(): Promise<void> {
    const cfg = getConfig();
    registerModels();
    await runPreflight();
    await runMigrations();

    const app = createApp(endpoints);
    const server = app.listen(cfg.PORT, () => {
        logger.info('Bootstrap', `WorkDoo HRMS API listening on http://localhost:${cfg.PORT}/api/v1`);
    });

    shutdown(() => {
        server.close((closeErr) => {
            if (closeErr) {
                logger.error('Shutdown', 'HTTP server close error', closeErr);
            }
            disconnectMongo()
                .catch((err) => logger.error('Shutdown', 'Mongo disconnect error', err))
                .finally(() => process.exit(0));
        });
    });
}

bootstrap().catch((err) => {
    logger.error('Bootstrap', 'Fatal startup failure', err);
    process.exit(1);
});
