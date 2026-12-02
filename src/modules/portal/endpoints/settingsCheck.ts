import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { PortalBaseArgs, PortalServices } from '../types';

export const settingsCheckHandler = ({ args }: Props<PortalBaseArgs, PortalServices>) => ({
    data: {
        allowed: true,
        role: args.user.loginRole,
        message: 'Full Admin/HR Settings access verified.',
    },
});

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        settingsCheckHandler,
    ),
    config: {
        method: 'GET' as const,
        path: '/portal/settings-check',
    },
};
