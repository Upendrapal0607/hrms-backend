import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useAssetService } from '../service';
import { AssetServices, AssignAssetArgs } from '../types';

export const assetAssign = async ({ services, args }: Props<AssignAssetArgs, AssetServices>) => {
    const data = await services.assetSrv.assignAsset({ services, args } as Props<AssignAssetArgs, AssetServices>);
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
        useJsonBody((z) => ({ employeeId: z.string().min(1) })),
        assetAssign,
    ),
    config: { method: 'POST' as const, path: '/assets/:id/assign' },
};
