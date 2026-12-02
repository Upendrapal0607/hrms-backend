"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.assetRequestCreate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const assetRequestCreate = async ({ services, args }) => {
    const data = await services.assetSrv.requestAsset({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.assetRequestCreate = assetRequestCreate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAssetService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.useJsonBody)((z) => ({
        assetCategory: z.enum(constants_1.ASSET_CATEGORIES),
        justification: z.string().min(4).max(1000),
        urgency: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
    })), exports.assetRequestCreate),
    config: { method: 'POST', path: '/assets/requests' },
};
//# sourceMappingURL=createRequest.js.map