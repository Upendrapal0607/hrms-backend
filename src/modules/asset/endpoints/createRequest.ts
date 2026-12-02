import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { ASSET_CATEGORIES } from '../constants';
import { useAssetService } from '../service';
import { AssetServices, CreateAssetRequestArgs } from '../types';

export const assetRequestCreate = async ({ services, args }: Props<CreateAssetRequestArgs, AssetServices>) => {
    const data = await services.assetSrv.requestAsset({ services, args } as Props<
        CreateAssetRequestArgs,
        AssetServices
    >);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAssetService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        useJsonBody((z) => ({
            assetCategory: z.enum(ASSET_CATEGORIES),
            justification: z.string().min(4).max(1000),
            urgency: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
        })),
        assetRequestCreate,
    ),
    config: { method: 'POST' as const, path: '/assets/requests' },
};
