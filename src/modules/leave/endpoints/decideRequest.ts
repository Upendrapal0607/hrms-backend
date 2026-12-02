import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { useLeaveService } from '../service';
import { DecideLeaveArgs, LeaveServices } from '../types';

export const decideLeaveRequestHandler = async ({ services, args }: Props<DecideLeaveArgs, LeaveServices>) => {
    const data = await services.leaveSrv.decideLeaveRequest({ services, args } as Props<
        DecideLeaveArgs,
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
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({ decision: z.enum(['APPROVED', 'REJECTED']) })),
        decideLeaveRequestHandler,
    ),
    config: { method: 'POST' as const, path: '/leave/requests/:id/decision' },
};
