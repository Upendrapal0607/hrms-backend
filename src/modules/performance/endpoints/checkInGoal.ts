import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { GOAL_STATUSES } from '../constants';
import { usePerformanceService } from '../service';
import { GoalCheckInArgs, PerformanceServices } from '../types';

export const goalCheckIn = async ({ services, args }: Props<GoalCheckInArgs, PerformanceServices>) => {
    const data = await services.perfSrv.checkInGoal({ services, args } as Props<GoalCheckInArgs, PerformanceServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePerformanceService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            note: z.string().min(2).max(1000),
            progressPercent: z.number().min(0).max(100),
            status: z.enum(GOAL_STATUSES).optional(),
        })),
        goalCheckIn,
    ),
    config: { method: 'POST' as const, path: '/performance/goals/:id/check-in' },
};
