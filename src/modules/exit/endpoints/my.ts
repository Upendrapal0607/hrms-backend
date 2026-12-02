import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useExitService } from '../service';
import { ExitBaseArgs, ExitServices } from '../types';

export const myExit = async ({ services, args }: Props<ExitBaseArgs, ExitServices>) => {
    const data = await services.exitSrv.getMyExit({ services, args } as Props<ExitBaseArgs, ExitServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useExitService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        myExit,
    ),
    config: { method: 'GET' as const, path: '/exits/my' },
};
