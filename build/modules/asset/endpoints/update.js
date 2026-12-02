"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.assetUpdate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const assetUpdate = async ({ services, args }) => {
    const data = await services.assetSrv.updateAsset({ services, args });
    return { data };
};
exports.assetUpdate = assetUpdate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAssetService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        name: z.string().min(2).max(160).optional(),
        category: z.enum(constants_1.ASSET_CATEGORIES).optional(),
        brand: z.string().max(80).optional(),
        serialNumber: z.string().max(100).optional(),
        purchaseDate: z.string().nullable().optional(),
        purchaseCost: z.number().min(0).optional(),
        warrantyExpiry: z.string().nullable().optional(),
        condition: z.enum(constants_1.ASSET_CONDITIONS).optional(),
        status: z.enum(constants_1.ASSET_STATUSES).optional(),
        notes: z.string().max(1000).optional(),
    })), exports.assetUpdate),
    config: { method: 'PATCH', path: '/assets/:id' },
};
//# sourceMappingURL=update.js.map