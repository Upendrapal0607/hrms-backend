import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { LETTER_TYPES } from '../constants';
import { useLetterService } from '../service';
import { CreateLetterRequestArgs, LetterServices } from '../types';

export const letterRequestCreate = async ({ services, args }: Props<CreateLetterRequestArgs, LetterServices>) => {
    const data = await services.letterSrv.requestLetter({ services, args } as Props<
        CreateLetterRequestArgs,
        LetterServices
    >);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLetterService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        useJsonBody((z) => ({
            type: z.enum(LETTER_TYPES),
            purpose: z.string().min(4).max(1000),
        })),
        letterRequestCreate,
    ),
    config: { method: 'POST' as const, path: '/letters/requests' },
};
