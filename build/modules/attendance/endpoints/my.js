"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.myAttendanceHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const myAttendanceHandler = async ({ services, args }) => {
    const data = await services.attendanceSrv.getMyAttendance({ services, args });
    return { data };
};
exports.myAttendanceHandler = myAttendanceHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAttendanceService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, hooks_1.useQueryString)((z) => ({ month: z.string().optional() })), exports.myAttendanceHandler),
    config: { method: 'GET', path: '/attendance/my' },
};
//# sourceMappingURL=my.js.map