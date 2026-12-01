import { NextFunction, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { AppError } from '../errors/appError';
import { logger } from '../logger';

export function errorMiddleware(err: unknown, req: Request, res: Response, _next: NextFunction): void {
    if (err instanceof AppError) {
        res.status(err.statusCode).json({
            statusCode: err.statusCode,
            error: err.name,
            message: err.message,
            code: err.code,
            ...(err.details ? { details: err.details } : {}),
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
        });
        return;
    }

    if (err instanceof ZodError) {
        res.status(400).json({
            statusCode: 400,
            error: 'ValidationError',
            message: err.issues.map((i) => i.message).join('; '),
            code: 'VALIDATION_ERROR',
            details: err.issues,
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
        });
        return;
    }

    if (err instanceof mongoose.Error.ValidationError) {
        res.status(400).json({
            statusCode: 400,
            error: 'MongooseValidationError',
            message: err.message,
            code: 'VALIDATION_ERROR',
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
        });
        return;
    }

    const rawErr = err as { code?: number; message?: string; stack?: string };
    if (rawErr?.code === 11000) {
        res.status(409).json({
            statusCode: 409,
            error: 'ConflictError',
            message: 'A record with that unique key already exists',
            code: 'DUPLICATE_KEY',
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
        });
        return;
    }

    logger.error(
        'ErrorMiddleware',
        `${req.method} ${req.originalUrl} -> 500: ${rawErr?.message || String(err)}`,
        rawErr?.stack,
    );

    res.status(500).json({
        statusCode: 500,
        error: 'InternalServerError',
        message: 'Internal server error',
        code: 'INTERNAL_ERROR',
        timestamp: new Date().toISOString(),
        path: req.originalUrl,
    });
}
