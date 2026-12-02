import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { usePortalService } from '../service';
import { PortalBaseArgs, PortalServices } from '../types';

export const employeeSummaryHandler = async ({ services, args }: Props<PortalBaseArgs, PortalServices>) => {
    const data = await services.portalSrv.getEmployeeSummary({ services, args } as Props<
        PortalBaseArgs,
        PortalServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePortalService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        employeeSummaryHandler,
    ),
    config: { method: 'GET' as const, path: '/portal/employee-summary' },
};
