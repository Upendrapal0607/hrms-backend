import { NextFunction, Request, Response } from 'express';
import { logger } from '../logger';

export function requestLoggerMiddleware(req: Request, res: Response, next: NextFunction): void {
    const started = Date.now();
    res.on('finish', () => {
        const ms = Date.now() - started;
        logger.info('HTTP', `${req.method} ${req.originalUrl} ${res.statusCode} (${ms}ms)`);
    });
    next();
}
