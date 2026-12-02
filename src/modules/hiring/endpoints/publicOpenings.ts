import { compose } from 'radash';
import { useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { useHiringService } from '../service';
import { HiringServices } from '../types';

export const publicOpeningsList = async ({ services, args }: Props<Record<string, unknown>, HiringServices>) => {
    const data = await services.hiringSrv.listPublicOpenings({ services, args } as Props<
        Record<string, unknown>,
        HiringServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHiringService() }),
        useLogging(),
        publicOpeningsList,
    ),
    config: { method: 'GET' as const, path: '/careers/openings' },
};
