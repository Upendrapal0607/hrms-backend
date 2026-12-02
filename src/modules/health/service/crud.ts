import { getConfig } from '../../../core/config';
import { pingMongo } from '../../../core/database';
import { Props } from '../../../lib/core';
import { HealthArgs, HealthServices } from '../types';

export const getHealthStatus = async (_props: Props<HealthArgs, HealthServices>) => {
    const cfg = getConfig();
    const mongoOk = await pingMongo();

    return {
        status: mongoOk ? ('ok' as const) : ('degraded' as const),
        service: 'work-doo-backend',
        version: 'v1',
        environment: cfg.NODE_ENV,
        database: {
            type: 'mongodb' as const,
            status: mongoOk ? ('connected' as const) : ('disconnected' as const),
        },
        aiEnabled: cfg.AI_ENABLED,
        timestamp: new Date().toISOString(),
    };
};
