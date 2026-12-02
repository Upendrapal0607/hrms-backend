import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useLeaveService } from '../service';
import { LeaveServices, UpdateLeaveTypeArgs } from '../types';

export const updateLeaveTypeHandler = async (
    props: Props<UpdateLeaveTypeArgs, LeaveServices> & { request: { body: unknown } },
) => {
    const data = await props.services.leaveSrv.updateLeaveType(props);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLeaveService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        updateLeaveTypeHandler,
    ),
    config: { method: 'PATCH' as const, path: '/leave/types/:id' },
};
