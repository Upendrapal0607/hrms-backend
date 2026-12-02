"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.exportEmployeesHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const exportEmployeesHandler = async ({ services, args }) => {
    const buffer = await services.employeeSrv.exportWorkbook({ services, args });
    return (0, core_2.binaryRes)({
        buffer,
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        filename: 'workdoo-employees.xlsx',
    });
};
exports.exportEmployeesHandler = exportEmployeesHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useEmployeeService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAdminPortal] }), (0, hooks_1.useQueryString)((z) => ({
        search: z.string().optional(),
        department: z.string().optional(),
        status: z.string().optional(),
    })), exports.exportEmployeesHandler),
    config: { method: 'GET', path: '/employees/export' },
};
//# sourceMappingURL=exportXlsx.js.map