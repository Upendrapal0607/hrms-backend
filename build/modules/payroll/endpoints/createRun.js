"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.runCreate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const runCreate = async ({ services, args }) => {
    const data = await services.payrollSrv.createOrRefreshRun({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.runCreate = runCreate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.usePayrollService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFinanceOrOwner, auth_1.isFullAdmin] }), (0, hooks_1.useJsonBody)((z) => ({
        year: z.number().int().min(2020).max(2100),
        month: z.number().int().min(1).max(12),
    })), exports.runCreate),
    config: { method: 'POST', path: '/payroll/runs' },
};
//# sourceMappingURL=createRun.js.map