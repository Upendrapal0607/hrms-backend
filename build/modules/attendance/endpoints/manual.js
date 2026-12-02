"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.manualAttendanceHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const manualAttendanceHandler = async ({ services, args }) => {
    const data = await services.attendanceSrv.adminUpsertAttendance({ services, args });
    return { data };
};
exports.manualAttendanceHandler = manualAttendanceHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAttendanceService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.useJsonBody)((z) => ({
        employeeId: z.string().min(1),
        attendanceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        clockInTime: z.string().regex(/^\d{2}:\d{2}$/),
        clockOutTime: z
            .string()
            .regex(/^\d{2}:\d{2}$/)
            .optional()
            .nullable(),
        reason: z.string().trim().min(1, 'Reason is required'),
    })), exports.manualAttendanceHandler),
    config: { method: 'POST', path: '/attendance/manual' },
};
//# sourceMappingURL=manual.js.map