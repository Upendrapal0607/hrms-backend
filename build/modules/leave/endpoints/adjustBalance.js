"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.adjustLeaveBalanceHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const adjustLeaveBalanceHandler = async ({ services, args }) => {
    const data = await services.leaveSrv.adjustLeaveBalance({ services, args });
    return { data };
};
exports.adjustLeaveBalanceHandler = adjustLeaveBalanceHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useLeaveService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.useJsonBody)((z) => ({
        employeeId: z.string().min(1),
        leaveTypeId: z.string().min(1),
        leaveYear: z.number().int().default(2026),
        deltaDays: z.number(),
        reason: z.string().trim().min(1),
    })), exports.adjustLeaveBalanceHandler),
    config: { method: 'POST', path: '/leave/balances/adjust' },
};
//# sourceMappingURL=adjustBalance.js.map