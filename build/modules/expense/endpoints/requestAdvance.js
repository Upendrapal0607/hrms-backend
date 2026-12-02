"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.salaryAdvanceRequest = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const salaryAdvanceRequest = async ({ services, args }) => {
    const data = await services.expenseSrv.requestSalaryAdvance({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.salaryAdvanceRequest = salaryAdvanceRequest;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useExpenseService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.useJsonBody)((z) => ({
        amount: z.number().positive(),
        currency: z.string().max(10).default('USD'),
        reason: z.string().min(4).max(1000),
        repaymentMonths: z.number().int().min(1).max(36).default(3),
    })), exports.salaryAdvanceRequest),
    config: { method: 'POST', path: '/expenses/advances' },
};
//# sourceMappingURL=requestAdvance.js.map