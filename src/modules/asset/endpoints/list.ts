import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { ASSET_CATEGORIES, ASSET_STATUSES } from '../constants';
import { useAssetService } from '../service';
import { AssetServices, ListAssetsArgs } from '../types';

export const assetList = async ({ services, args }: Props<ListAssetsArgs, AssetServices>) => {
    const data = await services.assetSrv.listAssets({ services, args } as Props<ListAssetsArgs, AssetServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAssetService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAdminPortal] }),
        useQueryString((z) => ({
            status: z.enum(ASSET_STATUSES).optional(),
            category: z.enum(ASSET_CATEGORIES).optional(),
            search: z.string().optional(),
        })),
        assetList,
    ),
    config: { method: 'GET' as const, path: '/assets' },
};
