import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { usePerformanceService } from '../service';
import { PerfBaseArgs, PerformanceServices } from '../types';

export const oneOnOnesList = async ({ services, args }: Props<PerfBaseArgs, PerformanceServices>) => {
    const data = await services.perfSrv.listOneOnOnes({ services, args } as Props<PerfBaseArgs, PerformanceServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePerformanceService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        oneOnOnesList,
    ),
    config: { method: 'GET' as const, path: '/performance/one-on-ones' },
};
