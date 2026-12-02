import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { FEEDBACK_TYPES } from '../constants';
import { useFeedbackService } from '../service';
import { FeedbackServices, ListFeedbackArgs } from '../types';

export const feedbackList = async ({ services, args }: Props<ListFeedbackArgs, FeedbackServices>) => {
    const result = await services.feedbackSrv.listFeedback({ services, args } as Props<
        ListFeedbackArgs,
        FeedbackServices
    >);
    return {
        data: result.items,
        meta: result.meta,
    };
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
        useQueryString((z) => ({
            tab: z.enum(['wall', 'received', 'given', 'all']).optional(),
            type: z.enum(FEEDBACK_TYPES).optional(),
            search: z.string().optional(),
            page: z.coerce.number().int().min(1).optional(),
            limit: z.coerce.number().int().min(1).max(100).optional(),
        })),
        feedbackList,
    ),
    config: {
        method: 'GET' as const,
        path: '/feedback',
    },
};
