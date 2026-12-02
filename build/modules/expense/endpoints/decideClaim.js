"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.expenseClaimDecide = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const expenseClaimDecide = async ({ services, args }) => {
    const data = await services.expenseSrv.decideExpenseClaim({ services, args });
    return { data };
};
exports.expenseClaimDecide = expenseClaimDecide;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useExpenseService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        action: z.enum(['MANAGER_APPROVE', 'FINANCE_APPROVE', 'MARK_PAID', 'REJECT']),
        note: z.string().max(500).optional(),
        paymentReference: z.string().max(100).optional(),
    })), exports.expenseClaimDecide),
    config: { method: 'POST', path: '/expenses/claims/:id/decision' },
};
//# sourceMappingURL=decideClaim.js.map