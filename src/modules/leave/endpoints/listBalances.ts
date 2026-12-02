import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useLeaveService } from '../service';
import { LeaveServices, ListBalancesArgs } from '../types';

export const listLeaveBalancesHandler = async ({ services, args }: Props<ListBalancesArgs, LeaveServices>) => {
    const data = await services.leaveSrv.listAdminLeaveBalances({ services, args } as Props<
        ListBalancesArgs,
        LeaveServices
    >);
    return { data };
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
            leaveTypeId: z.string().optional(),
        })),
        listLeaveBalancesHandler,
    ),
    config: { method: 'GET' as const, path: '/leave/balances' },
};
