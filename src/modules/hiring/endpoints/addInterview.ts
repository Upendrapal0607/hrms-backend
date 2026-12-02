import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isHiringManager } from '../../user/auth';
import { useHiringService } from '../service';
import { AddInterviewArgs, HiringServices } from '../types';

export const candidateAddInterview = async ({ services, args }: Props<AddInterviewArgs, HiringServices>) => {
    const data = await services.hiringSrv.addInterview({ services, args } as Props<AddInterviewArgs, HiringServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHiringService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isHiringManager] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            roundName: z.string().min(2).max(120),
            scheduledAt: z.string().min(4),
            interviewerName: z.string().min(2).max(120),
            rating: z.number().int().min(1).max(5).nullable().optional(),
            feedback: z.string().max(2000).optional(),
        })),
        candidateAddInterview,
    ),
    config: { method: 'POST' as const, path: '/hiring/candidates/:id/interviews' },
};
