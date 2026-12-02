"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.decideLeaveRequestHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const decideLeaveRequestHandler = async ({ services, args }) => {
    const data = await services.leaveSrv.decideLeaveRequest({ services, args });
    return { data };
};
exports.decideLeaveRequestHandler = decideLeaveRequestHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useLeaveService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({ decision: z.enum(['APPROVED', 'REJECTED']) })), exports.decideLeaveRequestHandler),
    config: { method: 'POST', path: '/leave/requests/:id/decision' },
};
//# sourceMappingURL=decideRequest.js.map