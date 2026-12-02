import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { DEFAULT_AUDIT_LIMIT } from '../constants';
import { useAuditService } from '../service';
import { AuditListArgs, AuditServices } from '../types';

export const listAuditLogs = async ({ services, args }: Props<AuditListArgs, AuditServices>) => {
    const result = await services.auditSrv.listAudits({ services, args } as Props<AuditListArgs, AuditServices>);
    return {
        data: result.items,
        meta: result.meta,
        filters: result.filters,
    };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAuditService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        useQueryString((z) => ({
            page: z.coerce.number().int().min(1).default(1),
            limit: z.coerce.number().int().min(1).max(100).default(DEFAULT_AUDIT_LIMIT),
            search: z.string().optional(),
            area: z.string().optional(),
            actor: z.string().optional(),
        })),
        listAuditLogs,
    ),
    config: {
        method: 'GET' as const,
        path: '/audit-logs',
    },
};
