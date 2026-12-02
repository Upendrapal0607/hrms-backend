import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { useAuthService } from '../service';
import { AuthBaseArgs, AuthServices } from '../types';

export const meHandler = async ({ services, args }: Props<AuthBaseArgs, AuthServices>) => {
    const data = await services.authSrv.getProfile({ services, args } as Props<AuthBaseArgs, AuthServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAuthService() }),
        useLogging(),
        useAuth(),
        meHandler,
    ),
    config: {
        method: 'GET' as const,
        path: '/auth/me',
    },
};
