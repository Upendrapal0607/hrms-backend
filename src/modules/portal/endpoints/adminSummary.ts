import { Request, Response } from 'express';
import { ADMIN_PORTAL_ROLES, LoginRole } from '../../../core/constants/roles';
import { UnauthorizedError } from '../../../core/errors/appError';
import { authenticateJwt, requireRoles } from '../../../core/middleware/auth';
import { Endpoint } from '../../../core/router';
import { countUsers } from '../../user/service';

export const adminSummaryHandler = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
        throw new UnauthorizedError();
    }
    const totalAccounts = await countUsers();
    const isFinanceOnly = req.user.loginRole === LoginRole.FINANCE;

    res.json({
        data: {
            portal: 'admin',
            viewerRole: req.user.loginRole,
            restrictedFinanceView: isFinanceOnly,
            capabilities: {
                canOnboard: !isFinanceOnly,
                canApproveLeave: !isFinanceOnly,
                canAccessSettings: !isFinanceOnly,
                canAccessAuditLog: !isFinanceOnly,
                canManagePayroll: true,
                canManageExpenses: true,
                canManageExits: true,
            },
            metrics: {
                totalAccounts,
                presentToday: 0,
                workingNow: 0,
                onLeave: isFinanceOnly ? null : 0,
            },
            phaseStatus: 'Phase 2 MongoDB + Node.js/TypeScript Foundation Ready (Module metrics arrive in Phase 3)',
        },
    });
};

export const endpoint: Endpoint = {
    config: {
        method: 'GET',
        path: '/portal/admin-summary',
        middlewares: [authenticateJwt, requireRoles(...ADMIN_PORTAL_ROLES)],
    },
    handler: adminSummaryHandler,
};
