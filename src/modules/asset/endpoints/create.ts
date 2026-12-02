import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { ASSET_CATEGORIES, ASSET_CONDITIONS } from '../constants';
import { useAssetService } from '../service';
import { AssetServices, CreateAssetArgs } from '../types';

export const assetCreate = async ({ services, args }: Props<CreateAssetArgs, AssetServices>) => {
    const data = await services.assetSrv.createAsset({ services, args } as Props<CreateAssetArgs, AssetServices>);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAssetService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        useJsonBody((z) => ({
            assetTag: z.string().max(40).optional(),
            name: z.string().min(2).max(160),
            category: z.enum(ASSET_CATEGORIES).default('LAPTOP'),
            brand: z.string().max(80).optional(),
            serialNumber: z.string().max(100).optional(),
            purchaseDate: z.string().nullable().optional(),
            purchaseCost: z.number().min(0).optional(),
            currency: z.string().max(10).optional(),
            warrantyExpiry: z.string().nullable().optional(),
            condition: z.enum(ASSET_CONDITIONS).optional(),
            notes: z.string().max(1000).optional(),
        })),
        assetCreate,
    ),
    config: { method: 'POST' as const, path: '/assets' },
};
