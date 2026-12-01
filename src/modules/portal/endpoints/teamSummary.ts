import { Request, Response } from 'express';
import { UnauthorizedError } from '../../../core/errors/appError';
import { authenticateJwt, requireManager } from '../../../core/middleware/auth';
import { Endpoint } from '../../../core/router';

export const teamSummaryHandler = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
        throw new UnauthorizedError();
    }
    await Promise.resolve();
    res.json({
        data: {
            manager: req.user.fullName,
            employeeCode: req.user.employeeCode,
            message: 'Manager RBAC verified. Direct report management arrives in Phase 3.',
        },
    });
};

export const endpoint: Endpoint = {
    config: {
        method: 'GET',
        path: '/portal/team-summary',
        middlewares: [authenticateJwt, requireManager],
    },
    handler: teamSummaryHandler,
};
