import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useAssetService } from '../service';
import { AssetBaseArgs, AssetServices } from '../types';

export const myAssets = async ({ services, args }: Props<AssetBaseArgs, AssetServices>) => {
    const data = await services.assetSrv.getMyAssetsData({ services, args } as Props<AssetBaseArgs, AssetServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAssetService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        myAssets,
    ),
    config: { method: 'GET' as const, path: '/assets/my' },
};
