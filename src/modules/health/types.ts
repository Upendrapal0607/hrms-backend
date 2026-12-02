import { MongoClient } from '../../core/database/client';
import { Props } from '../../lib/core';

export type HealthArgs = Record<string, unknown>;

export interface HealthServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    healthSrv: {
        getStatus: (props: Props<HealthArgs, HealthServices>) => Promise<{
            status: 'ok' | 'degraded';
            service: string;
            version: string;
            environment: string;
            database: { type: 'mongodb'; status: 'connected' | 'disconnected' };
            aiEnabled: boolean;
            timestamp: string;
        }>;
    };
}
