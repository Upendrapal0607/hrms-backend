import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { useLeaveService } from '../service';
import { LeaveServices, ListLeaveTypesArgs } from '../types';

export const listLeaveTypesHandler = async ({ services, args }: Props<ListLeaveTypesArgs, LeaveServices>) => {
    const data = await services.leaveSrv.listLeaveTypes({ services, args } as Props<ListLeaveTypesArgs, LeaveServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLeaveService() }),
        useLogging(),
        useAuth(),
        useQueryString((z) => ({
            includeArchived: z
                .enum(['true', 'false'])
                .optional()
                .transform((v) => v === 'true'),
        })),
        listLeaveTypesHandler,
    ),
    config: { method: 'GET' as const, path: '/leave/types' },
};
