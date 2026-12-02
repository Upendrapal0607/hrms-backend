"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.expenseClaimSubmit = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const expenseClaimSubmit = async ({ services, args }) => {
    const data = await services.expenseSrv.submitExpenseClaim({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.expenseClaimSubmit = expenseClaimSubmit;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useExpenseService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.useJsonBody)((z) => ({
        title: z.string().min(2).max(160),
        currency: z.string().max(10).default('USD'),
        bills: z
            .array(z.object({
            billDate: z.string().min(8),
            category: z.enum(constants_1.EXPENSE_CATEGORIES),
            description: z.string().min(2).max(300),
            amount: z.number().positive(),
            receiptFileId: z.string().nullable().optional(),
        }))
            .min(1),
    })), exports.expenseClaimSubmit),
    config: { method: 'POST', path: '/expenses/claims' },
};
//# sourceMappingURL=submitClaim.js.map