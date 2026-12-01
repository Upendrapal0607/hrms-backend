import { Request, Response } from 'express';
import { UnauthorizedError } from '../../../core/errors/appError';
import { authenticateJwt } from '../../../core/middleware/auth';
import { Endpoint } from '../../../core/router';
import { logoutUser } from '../service';

export const logoutHandler = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
        throw new UnauthorizedError();
    }
    const result = await logoutUser(req.user.userId);
    res.json({ data: result });
};

export const endpoint: Endpoint = {
    config: {
        method: 'POST',
        path: '/auth/logout',
        middlewares: [authenticateJwt],
    },
    handler: logoutHandler,
};
