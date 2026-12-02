"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.salaryAdvanceDecide = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const salaryAdvanceDecide = async ({ services, args }) => {
    const data = await services.expenseSrv.decideSalaryAdvance({ services, args });
    return { data };
};
exports.salaryAdvanceDecide = salaryAdvanceDecide;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useExpenseService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFinanceOrOwner] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        decision: z.enum(['APPROVED', 'DISBURSED', 'SETTLED', 'REJECTED']),
        reviewNote: z.string().max(500).optional(),
    })), exports.salaryAdvanceDecide),
    config: { method: 'POST', path: '/expenses/advances/:id/decision' },
};
//# sourceMappingURL=decideAdvance.js.map