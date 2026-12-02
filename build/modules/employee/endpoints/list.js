"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.listEmployeesHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const listEmployeesHandler = async ({ services, args }) => {
    const result = await services.employeeSrv.listEmployees({ services, args });
    return { data: result.items, meta: result.meta };
};
exports.listEmployeesHandler = listEmployeesHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useEmployeeService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAdminPortal] }), (0, hooks_1.useQueryString)((z) => ({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(20),
        search: z.string().optional(),
        department: z.string().optional(),
        status: z.string().optional(),
        sortBy: z.string().optional(),
        sortDir: z.enum(['asc', 'desc']).default('asc'),
    })), exports.listEmployeesHandler),
    config: { method: 'GET', path: '/employees' },
};
//# sourceMappingURL=list.js.map