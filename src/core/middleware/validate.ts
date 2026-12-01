import { NextFunction, Request, Response } from 'express';
import { ZodSchema } from 'zod';
import { BadRequestError } from '../errors/appError';

type RequestSource = 'body' | 'query' | 'params';

export function validate(schema: ZodSchema, source: RequestSource = 'body') {
    return (req: Request, _res: Response, next: NextFunction) => {
        const result = schema.safeParse(req[source]);
        if (!result.success) {
            const messages = result.error.issues.map((i) => i.message);
            return next(new BadRequestError(messages.join('; '), result.error.issues));
        }
        req[source] = result.data;
        next();
    };
}
