import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { usePerformanceService } from '../service';
import { CreateCycleArgs, PerformanceServices } from '../types';

export const cycleCreate = async ({ services, args }: Props<CreateCycleArgs, PerformanceServices>) => {
    const data = await services.perfSrv.createCycle({ services, args } as Props<CreateCycleArgs, PerformanceServices>);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePerformanceService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        useJsonBody((z) => ({
            name: z.string().min(2).max(160),
            periodLabel: z.string().min(2).max(40),
            selfReviewDeadline: z.string().min(8),
            managerReviewDeadline: z.string().min(8),
        })),
        cycleCreate,
    ),
    config: { method: 'POST' as const, path: '/performance/cycles' },
};
