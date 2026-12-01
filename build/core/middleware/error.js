"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorMiddleware = errorMiddleware;
const mongoose_1 = __importDefault(require("mongoose"));
const zod_1 = require("zod");
const appError_1 = require("../errors/appError");
const logger_1 = require("../logger");
function errorMiddleware(err, req, res, _next) {
    if (err instanceof appError_1.AppError) {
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
    if (err instanceof zod_1.ZodError) {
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
    if (err instanceof mongoose_1.default.Error.ValidationError) {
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
    const rawErr = err;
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
    logger_1.logger.error('ErrorMiddleware', `${req.method} ${req.originalUrl} -> 500: ${rawErr?.message || String(err)}`, rawErr?.stack);
    res.status(500).json({
        statusCode: 500,
        error: 'InternalServerError',
        message: 'Internal server error',
        code: 'INTERNAL_ERROR',
        timestamp: new Date().toISOString(),
        path: req.originalUrl,
    });
}
//# sourceMappingURL=error.js.map