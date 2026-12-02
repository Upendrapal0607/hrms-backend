"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.applyLeaveHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const applyLeaveHandler = async ({ services, args }) => {
    const data = await services.leaveSrv.applyLeave({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.applyLeaveHandler = applyLeaveHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useLeaveService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, hooks_1.useJsonBody)((z) => ({
        leaveTypeId: z.string().min(1),
        durationType: z.enum(['FULL_DAY', 'FIRST_HALF', 'SECOND_HALF']).default('FULL_DAY'),
        startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        reason: z.string().trim().min(1, 'Reason is required'),
    })), exports.applyLeaveHandler),
    config: { method: 'POST', path: '/leave/my/requests' },
};
//# sourceMappingURL=apply.js.map