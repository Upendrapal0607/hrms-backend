"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.assetRequestDecide = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const assetRequestDecide = async ({ services, args }) => {
    const data = await services.assetSrv.decideAssetRequest({ services, args });
    return { data };
};
exports.assetRequestDecide = assetRequestDecide;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAssetService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        decision: z.enum(['APPROVED', 'FULFILLED', 'REJECTED']),
        reviewNote: z.string().max(500).optional(),
    })), exports.assetRequestDecide),
    config: { method: 'POST', path: '/assets/requests/:id/decision' },
};
//# sourceMappingURL=decideRequest.js.map