"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.assetReturn = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const assetReturn = async ({ services, args }) => {
    const data = await services.assetSrv.returnAsset({ services, args });
    return { data };
};
exports.assetReturn = assetReturn;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAssetService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({ condition: z.enum(constants_1.ASSET_CONDITIONS).default('GOOD') })), exports.assetReturn),
    config: { method: 'POST', path: '/assets/:id/return' },
};
//# sourceMappingURL=returnAsset.js.map