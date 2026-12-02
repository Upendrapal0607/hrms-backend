"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.payslipPdf = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const payslipPdf = async ({ services, args }) => {
    const { filename, buffer } = await services.payrollSrv.generatePayslipPdf({ services, args });
    return (0, core_2.binaryRes)({
        buffer,
        filename,
        contentType: 'application/pdf',
    });
};
exports.payslipPdf = payslipPdf;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.usePayrollService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.usePathParams)((z) => ({
        runId: z.string().min(1),
        employeeId: z.string().min(1),
    })), exports.payslipPdf),
    config: { method: 'GET', path: '/payroll/runs/:runId/payslip/:employeeId/pdf' },
};
//# sourceMappingURL=payslipPdf.js.map