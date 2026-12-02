"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.runOneOff = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const runOneOff = async ({ services, args }) => {
    const data = await services.payrollSrv.addOneOffAdjustment({ services, args });
    return { data };
};
exports.runOneOff = runOneOff;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.usePayrollService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFinanceOrOwner, auth_1.isFullAdmin] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        employeeId: z.string().min(1),
        title: z.string().min(2).max(120),
        kind: z.enum(['BONUS', 'DEDUCTION']),
        amount: z.number().positive(),
    })), exports.runOneOff),
    config: { method: 'POST', path: '/payroll/runs/:id/one-off' },
};
//# sourceMappingURL=oneOff.js.map