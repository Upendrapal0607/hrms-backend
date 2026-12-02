import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { useExitService } from '../service';
import { ExitBaseArgs, ExitServices } from '../types';

export const exitList = async ({ services, args }: Props<ExitBaseArgs, ExitServices>) => {
    const data = await services.exitSrv.listExits({ services, args } as Props<ExitBaseArgs, ExitServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useExitService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAdminPortal] }),
        exitList,
    ),
    config: { method: 'GET' as const, path: '/exits' },
};
