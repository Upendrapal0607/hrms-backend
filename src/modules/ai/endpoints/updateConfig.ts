import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isOwnerOrSysAdmin } from '../../user/auth';
import { AI_PROVIDERS } from '../constants';
import { useAiService } from '../service';
import { AiServices, UpdateAiConfigArgs } from '../types';

export const aiConfigUpdate = async ({ services, args }: Props<UpdateAiConfigArgs, AiServices>) => {
    const data = await services.aiSrv.updateConfig({ services, args } as Props<UpdateAiConfigArgs, AiServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAiService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isOwnerOrSysAdmin] }),
        useJsonBody((z) => ({
            enabled: z.boolean(),
            provider: z.enum(AI_PROVIDERS),
            modelName: z.string().min(1).max(120),
            baseUrl: z.string().max(300).nullable().optional(),
            apiKey: z.string().max(400).nullable().optional(),
        })),
        aiConfigUpdate,
    ),
    config: { method: 'PUT' as const, path: '/ai/config' },
};
