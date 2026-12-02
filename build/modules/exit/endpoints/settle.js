"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.exitSettle = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const exitSettle = async ({ services, args }) => {
    const data = await services.exitSrv.calculateAndSettle({ services, args });
    return { data };
};
exports.exitSettle = exitSettle;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useExitService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFinanceOrOwner, auth_1.isFullAdmin] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        unpaidSalaryDays: z.number().min(0).max(60),
        leaveEncashmentDays: z.number().min(0).max(365),
        bonusOrReimbursement: z.number().min(0).optional(),
        noticeShortfallRecovery: z.number().min(0).optional(),
        assetRecovery: z.number().min(0).optional(),
        deactivateEmployee: z.boolean().optional(),
    })), exports.exitSettle),
    config: { method: 'POST', path: '/exits/:id/settlement' },
};
//# sourceMappingURL=settle.js.map