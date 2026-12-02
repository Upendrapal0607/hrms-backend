"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.myTaxDeclarationUpsert = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const myTaxDeclarationUpsert = async ({ services, args }) => {
    const data = await services.payrollSrv.upsertMyTaxDeclaration({ services, args });
    return { data };
};
exports.myTaxDeclarationUpsert = myTaxDeclarationUpsert;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.usePayrollService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.useJsonBody)((z) => ({
        financialYear: z.string().min(4),
        regimeId: z.string().min(1),
        sections: z.array(z.object({
            code: z.string().min(1),
            label: z.string().min(1),
            declaredAmount: z.number().min(0),
        })),
    })), exports.myTaxDeclarationUpsert),
    config: { method: 'POST', path: '/payroll/tax-declarations/my' },
};
//# sourceMappingURL=upsertTaxDecl.js.map