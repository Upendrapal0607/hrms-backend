import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { FEEDBACK_TYPES, FEEDBACK_VISIBILITIES } from '../constants';
import { useFeedbackService } from '../service';
import { CreateFeedbackArgs, FeedbackServices } from '../types';

export const feedbackCreate = async ({ services, args }: Props<CreateFeedbackArgs, FeedbackServices>) => {
    const item = await services.feedbackSrv.createFeedback({ services, args } as Props<
        CreateFeedbackArgs,
        FeedbackServices
    >);
    return res(201, { data: item });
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
        useJsonBody((z) => ({
            recipientEmployeeId: z.string().min(1),
            type: z.enum(FEEDBACK_TYPES).default('PRAISE'),
            visibility: z.enum(FEEDBACK_VISIBILITIES).default('PUBLIC'),
            badge: z.string().max(60).nullable().optional(),
            message: z.string().min(3).max(2000),
            tags: z.array(z.string().max(40)).max(8).optional(),
        })),
        feedbackCreate,
    ),
    config: {
        method: 'POST' as const,
        path: '/feedback',
    },
};
