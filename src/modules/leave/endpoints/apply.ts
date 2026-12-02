import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { useLeaveService } from '../service';
import { ApplyLeaveArgs, LeaveServices } from '../types';

export const applyLeaveHandler = async ({ services, args }: Props<ApplyLeaveArgs, LeaveServices>) => {
    const data = await services.leaveSrv.applyLeave({ services, args } as Props<ApplyLeaveArgs, LeaveServices>);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLeaveService() }),
        useLogging(),
        useAuth(),
        useJsonBody((z) => ({
            leaveTypeId: z.string().min(1),
            durationType: z.enum(['FULL_DAY', 'FIRST_HALF', 'SECOND_HALF']).default('FULL_DAY'),
            startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
            endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
            reason: z.string().trim().min(1, 'Reason is required'),
        })),
        applyLeaveHandler,
    ),
    config: { method: 'POST' as const, path: '/leave/my/requests' },
};
