import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { usePerformanceService } from '../service';
import { PerformanceServices, SubmitReviewStageArgs } from '../types';

export const reviewCalibrate = async ({ services, args }: Props<SubmitReviewStageArgs, PerformanceServices>) => {
    const data = await services.perfSrv.calibrateReview({ services, args } as Props<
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
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({ rating: z.number().min(1).max(5) })),
        reviewCalibrate,
    ),
    config: { method: 'POST' as const, path: '/performance/reviews/:id/calibrate' },
};
