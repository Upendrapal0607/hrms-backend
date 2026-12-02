import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { useLeaveService } from '../service';
import { LeaveIdArgs, LeaveServices } from '../types';

export const cancelLeaveRequestHandler = async ({ services, args }: Props<LeaveIdArgs, LeaveServices>) => {
    const data = await services.leaveSrv.cancelLeaveRequest({ services, args } as Props<LeaveIdArgs, LeaveServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLeaveService() }),
        useLogging(),
        useAuth(),
        usePathParams((z) => ({ id: z.string().min(1) })),
        cancelLeaveRequestHandler,
    ),
    config: { method: 'POST' as const, path: '/leave/requests/:id/cancel' },
};
