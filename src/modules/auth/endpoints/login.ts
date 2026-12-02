import { compose } from 'radash';
import { useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { useAuthService } from '../service';
import { AuthServices, LoginArgs } from '../types';

export const loginHandler = async ({ services, args }: Props<LoginArgs, AuthServices>) => {
    const data = await services.authSrv.loginUser({ services, args } as Props<LoginArgs, AuthServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAuthService() }),
        useLogging(),
        useJsonBody((z) => ({
            identifier: z.string().trim().min(1, 'Enter your employee ID or email.'),
            password: z.string().min(1, 'Enter your password.'),
        })),
        loginHandler,
    ),
    config: {
        method: 'POST' as const,
        path: '/auth/login',
    },
};
