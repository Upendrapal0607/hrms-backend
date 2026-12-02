import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useAssetService } from '../service';
import { AssetServices, DecideAssetRequestArgs } from '../types';

export const assetRequestDecide = async ({ services, args }: Props<DecideAssetRequestArgs, AssetServices>) => {
    const data = await services.assetSrv.decideAssetRequest({ services, args } as Props<
        DecideAssetRequestArgs,
        AssetServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAssetService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            decision: z.enum(['APPROVED', 'FULFILLED', 'REJECTED']),
            reviewNote: z.string().max(500).optional(),
        })),
        assetRequestDecide,
    ),
    config: { method: 'POST' as const, path: '/assets/requests/:id/decision' },
};
