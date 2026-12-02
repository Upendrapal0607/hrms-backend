import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isHiringManager } from '../../user/auth';
import { CANDIDATE_STAGES } from '../constants';
import { useHiringService } from '../service';
import { HiringServices, MoveStageArgs } from '../types';

export const candidateMoveStage = async ({ services, args }: Props<MoveStageArgs, HiringServices>) => {
    const data = await services.hiringSrv.moveStage({ services, args } as Props<MoveStageArgs, HiringServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHiringService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isHiringManager] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            stage: z.enum(CANDIDATE_STAGES),
            notes: z.string().max(2000).optional(),
            offerSalaryCtc: z.number().min(0).nullable().optional(),
        })),
        candidateMoveStage,
    ),
    config: { method: 'POST' as const, path: '/hiring/candidates/:id/stage' },
};
