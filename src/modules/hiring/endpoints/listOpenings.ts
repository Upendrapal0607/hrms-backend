import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isHiringManager } from '../../user/auth';
import { useHiringService } from '../service';
import { HiringBaseArgs, HiringServices } from '../types';

export const openingsList = async ({ services, args }: Props<HiringBaseArgs, HiringServices>) => {
    const data = await services.hiringSrv.listOpenings({ services, args } as Props<HiringBaseArgs, HiringServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHiringService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isHiringManager] }),
        openingsList,
    ),
    config: { method: 'GET' as const, path: '/hiring/openings' },
};
