import { Request, Response } from 'express';
import { UnauthorizedError } from '../../../core/errors/appError';
import { authenticateJwt } from '../../../core/middleware/auth';
import { Endpoint } from '../../../core/router';

export const employeeSummaryHandler = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
        throw new UnauthorizedError();
    }
    await Promise.resolve();
    res.json({
        data: {
            portal: 'employee',
            viewer: {
                fullName: req.user.fullName,
                employeeCode: req.user.employeeCode,
                loginRole: req.user.loginRole,
                isManager: req.user.isManager,
                isHiringManager: req.user.isHiringManager,
            },
            shiftPolicy: {
                shiftStart: '10:30',
                shiftEnd: '19:00',
                graceMinutes: 15,
                timezone: 'Asia/Kolkata',
            },
            phaseStatus:
                'Phase 2 MongoDB + Node.js/TypeScript Foundation Ready (Self-service workflows arrive in Phase 3)',
        },
    });
};

export const endpoint: Endpoint = {
    config: {
        method: 'GET',
        path: '/portal/employee-summary',
        middlewares: [authenticateJwt],
    },
    handler: employeeSummaryHandler,
};
