import { Request, Response } from 'express';
import { validate } from '../../../core/middleware/validate';
import { Endpoint } from '../../../core/router';
import { refreshBodySchema } from '../constants';
import { refreshSession } from '../service';

export const refreshHandler = async (req: Request, res: Response): Promise<void> => {
    const { refreshToken } = req.body as { refreshToken: string };
    const result = await refreshSession(refreshToken);
    res.json({ data: result });
};

export const endpoint: Endpoint = {
    config: {
        method: 'POST',
        path: '/auth/refresh',
        middlewares: [validate(refreshBodySchema)],
    },
    handler: refreshHandler,
};
