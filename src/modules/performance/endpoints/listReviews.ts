import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { usePerformanceService } from '../service';
import { PerfBaseArgs, PerformanceServices } from '../types';

export const reviewsList = async ({ services, args }: Props<PerfBaseArgs, PerformanceServices>) => {
    const data = await services.perfSrv.listReviews({ services, args } as Props<PerfBaseArgs, PerformanceServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePerformanceService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        reviewsList,
    ),
    config: { method: 'GET' as const, path: '/performance/reviews' },
};
