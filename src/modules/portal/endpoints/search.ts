import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { usePortalService } from '../service';
import { PortalSearchArgs, PortalServices } from '../types';

export const portalSearchHandler = async ({ services, args }: Props<PortalSearchArgs, PortalServices>) => {
    const data = await services.portalSrv.globalSearch({ services, args } as Props<PortalSearchArgs, PortalServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePortalService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        useQueryString((z) => ({ q: z.string().optional() })),
        portalSearchHandler,
    ),
    config: { method: 'GET' as const, path: '/portal/search' },
};
