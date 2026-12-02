import { isNumber } from 'radash';
import { AppError } from '../../core/errors/appError';
import { LumoError } from './error';
import type { BinaryPayload, Response } from './types';

export const isResponse = (value: unknown): value is Response => {
    return typeof value === 'object' && value !== null && (value as Response).type === '@response';
};

export const defaultResponse: Response = {
    type: '@response',
    status: 200,
    headers: {},
    body: {
        statusCode: 200,
        success: true,
    },
};

export const responseFromResult = (result: unknown): Response => {
    if (isResponse(result)) {
        return result;
    }

    if (result === null || result === undefined) {
        return defaultResponse;
    }

    return {
        ...defaultResponse,
        body: {
            statusCode: 200,
            success: true,
            ...(result as Record<string, unknown>),
        },
    };
};

export const responseFromError = (error: unknown): Response => {
    if (isResponse(error)) {
        return error;
    }

    const build = (status: number, message: string, key: string, details?: unknown): Response => ({
        ...defaultResponse,
        status,
        body: {
            statusCode: status,
            success: false,
            message,
            code: key,
            error: { message, key },
            ...(details ? { details } : {}),
        },
    });

    if (error instanceof LumoError) {
        return build(error.status, error.message, error.key, error.metadata);
    }

    if (error instanceof AppError) {
        return build(error.statusCode, error.message, error.code, error.details);
    }

    if (error instanceof Error) {
        return build(500, error.message || 'Internal Server Error', 'internal_error');
    }

    return build(500, 'Unknown Error', 'unknown_error');
};

export const response = (error: unknown, result: unknown): Response => {
    return error ? responseFromError(error) : responseFromResult(result);
};

export function res(statusOrBody: number | Record<string, unknown> = {}, bodyArg?: Record<string, unknown>): Response {
    const status = isNumber(statusOrBody) ? statusOrBody : 200;
    const body = isNumber(statusOrBody) ? bodyArg || {} : statusOrBody;
    return {
        ...defaultResponse,
        status,
        body: {
            statusCode: status,
            success: status < 400,
            ...body,
        },
    };
}

export function binaryRes(payload: BinaryPayload, status = 200): Response {
    return {
        type: '@response',
        status,
        headers: {
            'Content-Type': payload.contentType,
            'Content-Disposition': `attachment; filename="${payload.filename}"`,
        },
        body: {},
        binary: payload,
    };
}
