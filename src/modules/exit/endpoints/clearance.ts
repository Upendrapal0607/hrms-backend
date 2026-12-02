import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAdminPortal, isManager } from '../../user/auth';
import { useExitService } from '../service';
import { ClearanceToggleArgs, ExitServices } from '../types';

export const exitClearance = async ({ services, args }: Props<ClearanceToggleArgs, ExitServices>) => {
    const data = await services.exitSrv.toggleClearance({ services, args } as Props<ClearanceToggleArgs, ExitServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useExitService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAdminPortal, isManager] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            itemIndex: z.number().int().min(0),
            cleared: z.boolean(),
        })),
        exitClearance,
    ),
    config: { method: 'POST' as const, path: '/exits/:id/clearance' },
};
