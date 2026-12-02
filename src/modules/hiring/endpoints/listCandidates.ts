import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isHiringManager } from '../../user/auth';
import { CANDIDATE_STAGES } from '../constants';
import { useHiringService } from '../service';
import { HiringServices, ListCandidatesArgs } from '../types';

export const candidatesList = async ({ services, args }: Props<ListCandidatesArgs, HiringServices>) => {
    const data = await services.hiringSrv.listCandidates({ services, args } as Props<
        ListCandidatesArgs,
        HiringServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHiringService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isHiringManager] }),
        useQueryString((z) => ({
            jobId: z.string().optional(),
            stage: z.enum(CANDIDATE_STAGES).optional(),
            search: z.string().optional(),
        })),
        candidatesList,
    ),
    config: { method: 'GET' as const, path: '/hiring/candidates' },
};
