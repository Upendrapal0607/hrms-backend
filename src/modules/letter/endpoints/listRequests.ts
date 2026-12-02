import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useLetterService } from '../service';
import { LetterServices, ListLetterRequestsArgs } from '../types';

export const letterRequestList = async ({ services, args }: Props<ListLetterRequestsArgs, LetterServices>) => {
    const data = await services.letterSrv.listLetterRequests({ services, args } as Props<
        ListLetterRequestsArgs,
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
        useQueryString((z) => ({ status: z.string().optional() })),
        letterRequestList,
    ),
    config: { method: 'GET' as const, path: '/letters/requests' },
};
