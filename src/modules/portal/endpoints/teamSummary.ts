import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin, isManager } from '../../user/auth';
import { usePortalService } from '../service';
import { PortalBaseArgs, PortalServices } from '../types';

export const teamSummaryHandler = async ({ services, args }: Props<PortalBaseArgs, PortalServices>) => {
    const data = await services.portalSrv.getTeamSummary({ services, args } as Props<PortalBaseArgs, PortalServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePortalService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isManager, isFullAdmin] }),
        teamSummaryHandler,
    ),
    config: { method: 'GET' as const, path: '/portal/team-summary' },
};
