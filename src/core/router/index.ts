import { RequestHandler, Router } from 'express';
import { asyncHandler, AsyncRequestHandler } from '../../utils/asyncHandler';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface Endpoint {
    config: {
        method: HttpMethod;
        path: string;
        middlewares?: RequestHandler[];
    };
    handler: AsyncRequestHandler;
}

/**
 * Registers module endpoints onto an Express Router (inspired by webapp-node's addRoutes).
 */
export function addRoutes(router: Router, endpoints: Endpoint[]): Router {
    for (const ep of endpoints) {
        const method = ep.config.method.toLowerCase() as 'get' | 'post' | 'put' | 'patch' | 'delete';
        const middlewares = ep.config.middlewares ?? [];
        router[method](ep.config.path, ...middlewares, asyncHandler(ep.handler));
    }
    return router;
}
