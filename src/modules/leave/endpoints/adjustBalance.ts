import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useLeaveService } from '../service';
import { AdjustBalanceArgs, LeaveServices } from '../types';

export const adjustLeaveBalanceHandler = async ({ services, args }: Props<AdjustBalanceArgs, LeaveServices>) => {
    const data = await services.leaveSrv.adjustLeaveBalance({ services, args } as Props<
        AdjustBalanceArgs,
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
        useJsonBody((z) => ({
            employeeId: z.string().min(1),
            leaveTypeId: z.string().min(1),
            leaveYear: z.number().int().default(2026),
            deltaDays: z.number(),
            reason: z.string().trim().min(1),
        })),
        adjustLeaveBalanceHandler,
    ),
    config: { method: 'POST' as const, path: '/leave/balances/adjust' },
};
