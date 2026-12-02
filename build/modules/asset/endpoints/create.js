"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.assetCreate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const assetCreate = async ({ services, args }) => {
    const data = await services.assetSrv.createAsset({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.assetCreate = assetCreate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAssetService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.useJsonBody)((z) => ({
        assetTag: z.string().max(40).optional(),
        name: z.string().min(2).max(160),
        category: z.enum(constants_1.ASSET_CATEGORIES).default('LAPTOP'),
        brand: z.string().max(80).optional(),
        serialNumber: z.string().max(100).optional(),
        purchaseDate: z.string().nullable().optional(),
        purchaseCost: z.number().min(0).optional(),
        currency: z.string().max(10).optional(),
        warrantyExpiry: z.string().nullable().optional(),
        condition: z.enum(constants_1.ASSET_CONDITIONS).optional(),
        notes: z.string().max(1000).optional(),
    })), exports.assetCreate),
    config: { method: 'POST', path: '/assets' },
};
//# sourceMappingURL=create.js.map