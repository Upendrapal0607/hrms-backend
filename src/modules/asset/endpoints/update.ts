import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { ASSET_CATEGORIES, ASSET_CONDITIONS, ASSET_STATUSES } from '../constants';
import { useAssetService } from '../service';
import { AssetServices, UpdateAssetArgs } from '../types';

export const assetUpdate = async ({ services, args }: Props<UpdateAssetArgs, AssetServices>) => {
    const data = await services.assetSrv.updateAsset({ services, args } as Props<UpdateAssetArgs, AssetServices>);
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
            name: z.string().min(2).max(160).optional(),
            category: z.enum(ASSET_CATEGORIES).optional(),
            brand: z.string().max(80).optional(),
            serialNumber: z.string().max(100).optional(),
            purchaseDate: z.string().nullable().optional(),
            purchaseCost: z.number().min(0).optional(),
            warrantyExpiry: z.string().nullable().optional(),
            condition: z.enum(ASSET_CONDITIONS).optional(),
            status: z.enum(ASSET_STATUSES).optional(),
            notes: z.string().max(1000).optional(),
        })),
        assetUpdate,
    ),
    config: { method: 'PATCH' as const, path: '/assets/:id' },
};
