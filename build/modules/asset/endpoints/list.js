"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.assetList = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const assetList = async ({ services, args }) => {
    const data = await services.assetSrv.listAssets({ services, args });
    return { data };
};
exports.assetList = assetList;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAssetService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAdminPortal] }), (0, hooks_1.useQueryString)((z) => ({
        status: z.enum(constants_1.ASSET_STATUSES).optional(),
        category: z.enum(constants_1.ASSET_CATEGORIES).optional(),
        search: z.string().optional(),
    })), exports.assetList),
    config: { method: 'GET', path: '/assets' },
};
//# sourceMappingURL=list.js.map