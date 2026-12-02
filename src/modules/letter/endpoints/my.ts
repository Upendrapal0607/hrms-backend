import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useLetterService } from '../service';
import { LetterBaseArgs, LetterServices } from '../types';

export const myLetters = async ({ services, args }: Props<LetterBaseArgs, LetterServices>) => {
    const data = await services.letterSrv.getMyLettersData({ services, args } as Props<LetterBaseArgs, LetterServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLetterService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        myLetters,
    ),
    config: { method: 'GET' as const, path: '/letters/my' },
};
