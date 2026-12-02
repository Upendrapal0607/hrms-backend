import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useHiringService } from '../service';
import { CreateReferralArgs, HiringServices } from '../types';

export const referralCreate = async ({ services, args }: Props<CreateReferralArgs, HiringServices>) => {
    const data = await services.hiringSrv.createReferral({ services, args } as Props<
        CreateReferralArgs,
        HiringServices
    >);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHiringService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        useJsonBody((z) => ({
            jobId: z.string().min(1),
            fullName: z.string().min(2).max(120),
            email: z.string().email(),
            phone: z.string().max(40).optional(),
            notes: z.string().max(2000).optional(),
        })),
        referralCreate,
    ),
    config: { method: 'POST' as const, path: '/hiring/referrals' },
};
