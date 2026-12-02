import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { useAiService } from '../service';
import { AiBaseArgs, AiServices } from '../types';

export const aiInsights = async ({ services, args }: Props<AiBaseArgs, AiServices>) => {
    const data = await services.aiSrv.getInsights({ services, args } as Props<AiBaseArgs, AiServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAiService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAdminPortal] }),
        aiInsights,
    ),
    config: { method: 'GET' as const, path: '/ai/insights' },
};
