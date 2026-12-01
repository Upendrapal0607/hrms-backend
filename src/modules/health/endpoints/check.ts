import { Request, Response } from 'express';
import { getConfig } from '../../../core/config';
import { pingMongo } from '../../../core/database';
import { Endpoint } from '../../../core/router';

export const healthCheck = async (_req: Request, res: Response): Promise<void> => {
    const cfg = getConfig();
    const mongoOk = await pingMongo();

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

export const endpoint: Endpoint = {
    config: {
        method: 'GET',
        path: '/health',
    },
    handler: healthCheck,
};
