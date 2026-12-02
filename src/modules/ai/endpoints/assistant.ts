import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useAiService } from '../service';
import { AiServices, AssistantQueryArgs } from '../types';

export const aiAssistant = async ({ services, args }: Props<AssistantQueryArgs, AiServices>) => {
    const data = await services.aiSrv.askAssistant({ services, args } as Props<AssistantQueryArgs, AiServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAiService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        useJsonBody((z) => ({ prompt: z.string().min(2).max(2000) })),
        aiAssistant,
    ),
    config: { method: 'POST' as const, path: '/ai/assistant' },
};
