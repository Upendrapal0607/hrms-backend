import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { useLeaveService } from '../service';
import { LeaveServices, MyLeaveArgs } from '../types';

export const myLeaveHandler = async ({ services, args }: Props<MyLeaveArgs, LeaveServices>) => {
    const data = await services.leaveSrv.getMyLeaveData({ services, args } as Props<MyLeaveArgs, LeaveServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLeaveService() }),
        useLogging(),
        useAuth(),
        useQueryString((z) => ({
            year: z.coerce.number().int().min(2020).max(2100).default(2026),
        })),
        myLeaveHandler,
    ),
    config: { method: 'GET' as const, path: '/leave/my' },
};
