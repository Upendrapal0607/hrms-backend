import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { JOB_STATUSES } from '../constants';
import { useHiringService } from '../service';
import { CreateOpeningArgs, HiringServices } from '../types';

export const openingCreate = async ({ services, args }: Props<CreateOpeningArgs, HiringServices>) => {
    const data = await services.hiringSrv.createOpening({ services, args } as Props<CreateOpeningArgs, HiringServices>);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHiringService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        useJsonBody((z) => ({
            title: z.string().min(2).max(160),
            department: z.string().min(2).max(100),
            location: z.string().min(2).max(120),
            employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN']).default('FULL_TIME'),
            workMode: z.enum(['ONSITE', 'HYBRID', 'REMOTE']).default('HYBRID'),
            description: z.string().min(5).max(10000),
            requirements: z.string().max(10000).optional(),
            openingsCount: z.number().int().min(1).max(100).default(1),
            hiringManagerId: z.string().nullable().optional(),
            status: z.enum(JOB_STATUSES).default('OPEN'),
            isPublic: z.boolean().default(true),
        })),
        openingCreate,
    ),
    config: { method: 'POST' as const, path: '/hiring/openings' },
};
