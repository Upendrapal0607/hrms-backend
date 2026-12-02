import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isHiringManager } from '../../user/auth';
import { useAiService } from '../service';
import { AiServices, ScreenCandidateArgs } from '../types';

export const aiScreenCandidate = async ({ services, args }: Props<ScreenCandidateArgs, AiServices>) => {
    const data = await services.aiSrv.screenCandidate({ services, args } as Props<ScreenCandidateArgs, AiServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAiService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isHiringManager] }),
        useJsonBody((z) => ({ candidateId: z.string().min(1) })),
        aiScreenCandidate,
    ),
    config: { method: 'POST' as const, path: '/ai/screen-candidate' },
};
