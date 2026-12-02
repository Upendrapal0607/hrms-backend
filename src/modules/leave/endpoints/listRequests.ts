import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useLeaveService } from '../service';
import { LeaveServices, ListLeaveRequestsArgs } from '../types';

export const listLeaveRequestsHandler = async ({ services, args }: Props<ListLeaveRequestsArgs, LeaveServices>) => {
    const data = await services.leaveSrv.listAdminLeaveRequests({ services, args } as Props<
        ListLeaveRequestsArgs,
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
            status: z.string().optional(),
            leaveTypeId: z.string().optional(),
            search: z.string().optional(),
        })),
        listLeaveRequestsHandler,
    ),
    config: { method: 'GET' as const, path: '/leave/requests' },
};
