"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.listLeaveRequestsHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const listLeaveRequestsHandler = async ({ services, args }) => {
    const data = await services.leaveSrv.listAdminLeaveRequests({ services, args });
    return { data };
};
exports.listLeaveRequestsHandler = listLeaveRequestsHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useLeaveService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.useQueryString)((z) => ({
        status: z.string().optional(),
        leaveTypeId: z.string().optional(),
        search: z.string().optional(),
    })), exports.listLeaveRequestsHandler),
    config: { method: 'GET', path: '/leave/requests' },
};
//# sourceMappingURL=listRequests.js.map