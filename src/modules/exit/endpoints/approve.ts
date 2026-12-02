import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useExitService } from '../service';
import { ApproveExitArgs, ExitServices } from '../types';

export const exitApprove = async ({ services, args }: Props<ApproveExitArgs, ExitServices>) => {
    const data = await services.exitSrv.approveExit({ services, args } as Props<ApproveExitArgs, ExitServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useExitService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({ lastWorkingDay: z.string().min(8) })),
        exitApprove,
    ),
    config: { method: 'POST' as const, path: '/exits/:id/approve' },
};
