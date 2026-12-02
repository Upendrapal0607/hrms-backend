"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.requestCorrectionHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const requestCorrectionHandler = async ({ services, args, }) => {
    const data = await services.attendanceSrv.requestCorrection({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.requestCorrectionHandler = requestCorrectionHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAttendanceService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, hooks_1.useJsonBody)((z) => ({
        attendanceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        issueType: z.enum(['CLOCK_IN', 'CLOCK_OUT', 'BOTH']),
        requestedClockIn: z.string().optional().nullable(),
        requestedClockOut: z.string().optional().nullable(),
        reason: z.string().trim().min(1, 'Reason is required'),
    })), exports.requestCorrectionHandler),
    config: { method: 'POST', path: '/attendance/corrections' },
};
//# sourceMappingURL=requestCorrection.js.map