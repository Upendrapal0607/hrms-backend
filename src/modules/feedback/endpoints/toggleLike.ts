import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useFeedbackService } from '../service';
import { FeedbackIdArgs, FeedbackServices } from '../types';

export const feedbackToggleLike = async ({ services, args }: Props<FeedbackIdArgs, FeedbackServices>) => {
    const data = await services.feedbackSrv.toggleFeedbackLike({ services, args } as Props<
        FeedbackIdArgs,
        FeedbackServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({
            ...useCoreServices(),
            ...useFeedbackService(),
        }),
        useLogging(),
        useAuth(),
        useRoleAuth({
            roles: [isAnyMember],
        }),
        usePathParams((z) => ({
            id: z.string().min(1),
        })),
        feedbackToggleLike,
    ),
    config: {
        method: 'POST' as const,
        path: '/feedback/:id/like',
    },
};
