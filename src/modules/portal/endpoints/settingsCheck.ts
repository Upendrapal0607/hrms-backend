import { Request, Response } from 'express';
import { FULL_ADMIN_ROLES } from '../../../core/constants/roles';
import { UnauthorizedError } from '../../../core/errors/appError';
import { authenticateJwt, requireRoles } from '../../../core/middleware/auth';
import { Endpoint } from '../../../core/router';

export const settingsCheckHandler = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
        throw new UnauthorizedError();
    }
    await Promise.resolve();
    res.json({
        data: {
            allowed: true,
            role: req.user.loginRole,
            message: 'Full Admin/HR Settings access verified.',
        },
    });
};

export const endpoint: Endpoint = {
    config: {
        method: 'GET',
        path: '/portal/settings-check',
        middlewares: [authenticateJwt, requireRoles(...FULL_ADMIN_ROLES)],
    },
    handler: settingsCheckHandler,
};
