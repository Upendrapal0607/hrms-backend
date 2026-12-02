import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { EXIT_TYPES } from '../constants';
import { useExitService } from '../service';
import { ExitServices, ResignArgs } from '../types';

export const exitResign = async ({ services, args }: Props<ResignArgs, ExitServices>) => {
    const data = await services.exitSrv.submitResignation({ services, args } as Props<ResignArgs, ExitServices>);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useExitService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        useJsonBody((z) => ({
            reason: z.string().min(4).max(2000),
            proposedLwd: z.string().min(8),
            exitType: z.enum(EXIT_TYPES).optional(),
        })),
        exitResign,
    ),
    config: { method: 'POST' as const, path: '/exits/resign' },
};
