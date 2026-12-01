import { Request, Response } from 'express';
import { UnauthorizedError } from '../../../core/errors/appError';
import { authenticateJwt } from '../../../core/middleware/auth';
import { Endpoint } from '../../../core/router';
import { getProfileByUserId } from '../service';

export const meHandler = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
        throw new UnauthorizedError();
    }
    const profile = await getProfileByUserId(req.user.userId);
    res.json({ data: profile });
};

export const endpoint: Endpoint = {
    config: {
        method: 'GET',
        path: '/auth/me',
        middlewares: [authenticateJwt],
    },
    handler: meHandler,
};
