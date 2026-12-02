import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { useAssetService } from '../service';
import { AssetServices, ListAssetRequestsArgs } from '../types';

export const assetRequestList = async ({ services, args }: Props<ListAssetRequestsArgs, AssetServices>) => {
    const data = await services.assetSrv.listAssetRequests({ services, args } as Props<
        ListAssetRequestsArgs,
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
        useRoleAuth({ roles: [isAdminPortal] }),
        useQueryString((z) => ({ status: z.string().optional() })),
        assetRequestList,
    ),
    config: { method: 'GET' as const, path: '/assets/requests' },
};
