"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.exitClearance = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const exitClearance = async ({ services, args }) => {
    const data = await services.exitSrv.toggleClearance({ services, args });
    return { data };
};
exports.exitClearance = exitClearance;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useExitService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAdminPortal, auth_1.isManager] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        itemIndex: z.number().int().min(0),
        cleared: z.boolean(),
    })), exports.exitClearance),
    config: { method: 'POST', path: '/exits/:id/clearance' },
};
//# sourceMappingURL=clearance.js.map