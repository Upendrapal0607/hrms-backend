import { compose } from 'radash';
import { useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { useAuthService } from '../service';
import { AuthServices, RefreshArgs } from '../types';

export const refreshHandler = async ({ services, args }: Props<RefreshArgs, AuthServices>) => {
    const data = await services.authSrv.refreshSession({ services, args } as Props<RefreshArgs, AuthServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAuthService() }),
        useLogging(),
        useJsonBody((z) => ({
            refreshToken: z.string().min(1, 'Refresh token is required'),
        })),
        refreshHandler,
    ),
    config: {
        method: 'POST' as const,
        path: '/auth/refresh',
    },
};
