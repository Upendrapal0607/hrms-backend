import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { LETTER_TYPES } from '../constants';
import { useLetterService } from '../service';
import { LetterServices, ListLettersArgs } from '../types';

export const letterList = async ({ services, args }: Props<ListLettersArgs, LetterServices>) => {
    const data = await services.letterSrv.listLetters({ services, args } as Props<ListLettersArgs, LetterServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLetterService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        useQueryString((z) => ({
            type: z.enum(LETTER_TYPES).optional(),
            search: z.string().optional(),
        })),
        letterList,
    ),
    config: { method: 'GET' as const, path: '/letters' },
};
