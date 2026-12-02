import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { usePerformanceService } from '../service';
import { CycleIdArgs, PerformanceServices } from '../types';

export const cycleLaunch = async ({ services, args }: Props<CycleIdArgs, PerformanceServices>) => {
    const data = await services.perfSrv.launchCycle({ services, args } as Props<CycleIdArgs, PerformanceServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePerformanceService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        cycleLaunch,
    ),
    config: { method: 'POST' as const, path: '/performance/cycles/:id/launch' },
};
