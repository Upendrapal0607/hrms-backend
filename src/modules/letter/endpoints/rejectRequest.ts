import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useLetterService } from '../service';
import { LetterServices, RejectLetterRequestArgs } from '../types';

export const letterRequestReject = async ({ services, args }: Props<RejectLetterRequestArgs, LetterServices>) => {
    const data = await services.letterSrv.rejectLetterRequest({ services, args } as Props<
        RejectLetterRequestArgs,
        LetterServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLetterService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({ reviewNote: z.string().max(500).optional() })),
        letterRequestReject,
    ),
    config: { method: 'POST' as const, path: '/letters/requests/:id/reject' },
};
