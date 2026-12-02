import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { ASSET_CONDITIONS } from '../constants';
import { useAssetService } from '../service';
import { AssetServices, ReturnAssetArgs } from '../types';

export const assetReturn = async ({ services, args }: Props<ReturnAssetArgs, AssetServices>) => {
    const data = await services.assetSrv.returnAsset({ services, args } as Props<ReturnAssetArgs, AssetServices>);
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
        useJsonBody((z) => ({ condition: z.enum(ASSET_CONDITIONS).default('GOOD') })),
        assetReturn,
    ),
    config: { method: 'POST' as const, path: '/assets/:id/return' },
};
