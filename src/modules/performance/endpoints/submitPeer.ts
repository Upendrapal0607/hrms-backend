import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { usePerformanceService } from '../service';
import { PerformanceServices, SubmitReviewStageArgs } from '../types';

export const reviewSubmitPeer = async ({ services, args }: Props<SubmitReviewStageArgs, PerformanceServices>) => {
    const data = await services.perfSrv.submitPeerFeedback({ services, args } as Props<
        SubmitReviewStageArgs,
        PerformanceServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePerformanceService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            summary: z.string().min(4).max(3000),
            rating: z.number().min(1).max(5).default(4),
        })),
        reviewSubmitPeer,
    ),
    config: { method: 'POST' as const, path: '/performance/reviews/:id/peer' },
};
