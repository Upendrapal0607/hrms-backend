import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { usePerformanceService } from '../service';
import { ListGoalsArgs, PerformanceServices } from '../types';

export const goalsList = async ({ services, args }: Props<ListGoalsArgs, PerformanceServices>) => {
    const data = await services.perfSrv.listGoals({ services, args } as Props<ListGoalsArgs, PerformanceServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePerformanceService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        useQueryString((z) => ({ employeeId: z.string().optional() })),
        goalsList,
    ),
    config: { method: 'GET' as const, path: '/performance/goals' },
};
