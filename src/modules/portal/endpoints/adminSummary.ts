import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { usePortalService } from '../service';
import { PortalBaseArgs, PortalServices } from '../types';

export const adminSummaryHandler = async ({ services, args }: Props<PortalBaseArgs, PortalServices>) => {
    const data = await services.portalSrv.getAdminSummary({ services, args } as Props<PortalBaseArgs, PortalServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePortalService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAdminPortal] }),
        adminSummaryHandler,
    ),
    config: { method: 'GET' as const, path: '/portal/admin-summary' },
};
