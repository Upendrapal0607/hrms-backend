"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.clockOutHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const clockOutHandler = async ({ services, args }) => {
    const data = await services.attendanceSrv.clockOut({ services, args });
    return { data };
};
exports.clockOutHandler = clockOutHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAttendanceService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), exports.clockOutHandler),
    config: { method: 'POST', path: '/attendance/clock-out' },
};
//# sourceMappingURL=clockOut.js.map