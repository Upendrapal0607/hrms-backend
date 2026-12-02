import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { usePerformanceService } from '../service';
import { CreateGoalArgs, PerformanceServices } from '../types';

export const goalCreate = async ({ services, args }: Props<CreateGoalArgs, PerformanceServices>) => {
    const data = await services.perfSrv.createGoal({ services, args } as Props<CreateGoalArgs, PerformanceServices>);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePerformanceService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        useJsonBody((z) => ({
            employeeId: z.string().optional(),
            title: z.string().min(2).max(200),
            description: z.string().max(2000).optional(),
            metricTarget: z.string().max(100).optional(),
            dueDate: z.string().min(8),
        })),
        goalCreate,
    ),
    config: { method: 'POST' as const, path: '/performance/goals' },
};
