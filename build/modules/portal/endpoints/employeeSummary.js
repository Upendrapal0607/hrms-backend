"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.employeeSummaryHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const employeeSummaryHandler = async ({ services, args }) => {
    const data = await services.portalSrv.getEmployeeSummary({ services, args });
    return { data };
};
exports.employeeSummaryHandler = employeeSummaryHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.usePortalService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), exports.employeeSummaryHandler),
    config: { method: 'GET', path: '/portal/employee-summary' },
};
//# sourceMappingURL=employeeSummary.js.map