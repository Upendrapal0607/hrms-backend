import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useLeaveService } from '../service';
import { CreateLeaveTypeArgs, LeaveServices } from '../types';

export const createLeaveTypeHandler = async ({ services, args }: Props<CreateLeaveTypeArgs, LeaveServices>) => {
    const data = await services.leaveSrv.createLeaveType({ services, args } as Props<
        CreateLeaveTypeArgs,
        LeaveServices
    >);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLeaveService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        useJsonBody((z) => ({
            code: z
                .string()
                .trim()
                .regex(/^[a-z0-9_]+$/, 'Id must contain lowercase letters, digits, or _'),
            name: z.string().trim().min(1),
            isPaid: z.boolean().default(true),
            daysPerYear: z.number().min(0).default(12),
            isUnlimited: z.boolean().default(false),
            accrualType: z.enum(['YEARLY', 'MONTHLY']).default('YEARLY'),
            prorateJoinersLeavers: z.boolean().default(true),
            carryForwardMaxDays: z.number().min(0).nullable().default(null),
            allowHalfDays: z.boolean().default(true),
            allowNegativeBalance: z.boolean().default(false),
        })),
        createLeaveTypeHandler,
    ),
    config: { method: 'POST' as const, path: '/leave/types' },
};
