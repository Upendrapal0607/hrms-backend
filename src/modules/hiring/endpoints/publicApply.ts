import { compose } from 'radash';
import { useCoreServices } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { useHiringService } from '../service';
import { HiringServices, PublicApplyArgs } from '../types';

export const publicApply = async ({ services, args }: Props<PublicApplyArgs, HiringServices>) => {
    const data = await services.hiringSrv.applyPublic({ services, args } as Props<PublicApplyArgs, HiringServices>);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHiringService() }),
        useLogging(),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            fullName: z.string().min(2).max(120),
            email: z.string().email(),
            phone: z.string().max(40).optional(),
            resumeFileId: z.string().nullable().optional(),
            resumeUrl: z.string().max(500).nullable().optional(),
            notes: z.string().max(2000).optional(),
        })),
        publicApply,
    ),
    config: { method: 'POST' as const, path: '/careers/openings/:id/apply' },
};
