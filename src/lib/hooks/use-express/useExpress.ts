import { Request as ExpressRequest, Response as ExpressResponse, NextFunction } from 'express';
import { isPromise, try as tryit } from 'radash';
import { LumoError, Props, props, Response, response } from '../../core';
import { logger } from '../../../core/logger';

export interface PropsFromExpress extends Props {
    framework: {
        req: ExpressRequest;
        res: ExpressResponse;
        next: NextFunction;
    };
}

type ExpressFunc = (args: PropsFromExpress) => Promise<unknown> | unknown;

const makeRequest = (req: ExpressRequest) => ({
    url: req.originalUrl,
    path: req.path,
    file: (req as ExpressRequest & { file?: unknown }).file,
    files: (req as ExpressRequest & { files?: unknown }).files,
    method: req.method,
    ip: req.ip || '',
    startedAt: Date.now(),
    protocol: req.protocol,
    headers: req.headers,
    cookies: req.cookies as Record<string, string> | undefined,
    body: (req.body as Record<string, unknown> | null) ?? null,
    query: (req.query as Record<string, unknown>) || {},
    params: (req.params as Record<string, unknown>) || {},
});

function sendExpressResponse(expressRes: ExpressResponse, finalResponse: Response): void {
    expressRes.status(finalResponse.status);
    for (const [key, val] of Object.entries(finalResponse.headers || {})) {
        expressRes.setHeader(key, val);
    }
    if (finalResponse.cookies?.length) {
        for (const cookie of finalResponse.cookies) {
            expressRes.cookie(cookie.name, cookie.value, cookie.options || {});
        }
    }
    if (finalResponse.binary) {
        expressRes.send(finalResponse.binary.buffer);
        return;
    }
    if (expressRes.headersSent) {
        return;
    }
    expressRes.json(finalResponse.body);
}

async function withExpress(func: ExpressFunc, req: ExpressRequest, expressRes: ExpressResponse, next: NextFunction) {
    const [error, result] = await tryit(async () => {
        const resolved = isPromise(func) ? await func : func;
        return await resolved({
            ...props(),
            request: makeRequest(req),
            framework: {
                req,
                res: expressRes,
                next,
            },
        });
    })();

    if (error && !(error instanceof LumoError)) {
        logger.error('ExpressHook', 'Unhandled endpoint error', error);
    }

    const finalResponse = response(error, result);
    sendExpressResponse(expressRes, finalResponse);
    return finalResponse;
}

export const useExpress =
    () =>
    (func: ExpressFunc) =>
    async (req: ExpressRequest, expressRes: ExpressResponse, next: NextFunction): Promise<void> => {
        await withExpress(func, req, expressRes, next);
    };
