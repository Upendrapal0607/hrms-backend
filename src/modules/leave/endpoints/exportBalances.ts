import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { binaryRes, Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useLeaveService } from '../service';
import { ExportBalancesArgs, LeaveServices } from '../types';

export const exportLeaveBalancesHandler = async ({ services, args }: Props<ExportBalancesArgs, LeaveServices>) => {
    const buffer = await services.leaveSrv.exportLeaveBalancesXlsx({ services, args } as Props<
        ExportBalancesArgs,
        LeaveServices
    >);
    return binaryRes({
        buffer,
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        filename: `leave-balances-${args.year || 2026}.xlsx`,
    });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLeaveService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        useQueryString((z) => ({
            year: z.coerce.number().int().min(2020).max(2100).default(2026),
        })),
        exportLeaveBalancesHandler,
    ),
    config: { method: 'GET' as const, path: '/leave/balances/export' },
};
