import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Router } from 'express';
import helmet from 'helmet';
import { getConfig } from '../config';
import { NotFoundError } from '../errors/appError';
import { logger } from '../logger';
import { errorMiddleware } from '../middleware/error';
import { requestLoggerMiddleware } from '../middleware/requestLogger';
import { addRoutes, Endpoint } from '../router';

export function createApp(endpoints: Endpoint[]): express.Express {
    const cfg = getConfig();
    const app = express();

    app.use(helmet());
    app.use(
        cors({
            origin: cfg.CORS_ORIGIN.split(',').map((o) => o.trim()),
            credentials: true,
        }),
    );
    app.use(cookieParser());
    app.use(express.json({ limit: '2mb' }));
    app.use(express.urlencoded({ extended: true }));
    app.use(requestLoggerMiddleware);

    const v1Router = addRoutes(Router(), endpoints);
    app.use('/api/v1', v1Router);

    app.use((req, _res, next) => {
        next(new NotFoundError(`Route not found: ${req.method} ${req.originalUrl}`));
    });

    app.use(errorMiddleware);
    return app;
}

export function shutdown(onShutdown: () => void): void {
    const handleSignal = (signal: string) => {
        logger.info('Shutdown', `Received ${signal}, shutting down gracefully...`);
        onShutdown();
    };
    process.on('SIGINT', () => handleSignal('SIGINT'));
    process.on('SIGTERM', () => handleSignal('SIGTERM'));
}
