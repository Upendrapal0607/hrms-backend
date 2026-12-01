import { Request, Response } from 'express';
import { FULL_ADMIN_ROLES } from '../../../core/constants/roles';
import { authenticateJwt, requireRoles } from '../../../core/middleware/auth';
import { Endpoint } from '../../../core/router';
import { DEFAULT_AUDIT_LIMIT } from '../constants';
import { listRecentAudits } from '../service';

export const listAuditLogs = async (req: Request, res: Response): Promise<void> => {
    const rawLimit = Number(req.query.limit || DEFAULT_AUDIT_LIMIT);
    const logs = await listRecentAudits(Number.isFinite(rawLimit) && rawLimit > 0 ? rawLimit : DEFAULT_AUDIT_LIMIT);
    res.json({ data: logs });
};

export const endpoint: Endpoint = {
    config: {
        method: 'GET',
        path: '/audit-logs',
        middlewares: [authenticateJwt, requireRoles(...FULL_ADMIN_ROLES)],
    },
    handler: listAuditLogs,
};
