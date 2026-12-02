import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { JOB_STATUSES } from '../constants';
import { useHiringService } from '../service';
import { HiringServices, UpdateOpeningArgs } from '../types';

export const openingUpdate = async ({ services, args }: Props<UpdateOpeningArgs, HiringServices>) => {
    const data = await services.hiringSrv.updateOpening({ services, args } as Props<UpdateOpeningArgs, HiringServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHiringService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            title: z.string().min(2).max(160).optional(),
            department: z.string().optional(),
            location: z.string().optional(),
            status: z.enum(JOB_STATUSES).optional(),
            isPublic: z.boolean().optional(),
            openingsCount: z.number().int().min(1).optional(),
        })),
        openingUpdate,
    ),
    config: { method: 'PATCH' as const, path: '/hiring/openings/:id' },
};
