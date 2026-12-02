import { NextFunction, Request, RequestHandler, Response, Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type EndpointHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

export interface Endpoint {
    config: {
        method: HttpMethod;
        path: string;
        middlewares?: RequestHandler[];
    };
    handler: EndpointHandler;
}

/**
 * Registers module endpoints onto an Express Router (matching webapp-node's addRoutes pattern).
 */
export function addRoutes(router: Router, endpoints: Endpoint[]): Router {
    for (const ep of endpoints) {
        const method = ep.config.method.toLowerCase() as 'get' | 'post' | 'put' | 'patch' | 'delete';
        const middlewares = ep.config.middlewares ?? [];
        if (middlewares.length > 0) {
            router[method](ep.config.path, ...middlewares, asyncHandler(ep.handler));
        } else {
            router[method](ep.config.path, asyncHandler(ep.handler));
        }
    }
    return router;
}
