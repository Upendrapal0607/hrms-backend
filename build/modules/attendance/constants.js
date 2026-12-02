"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.correctionDecisionSchema = exports.correctionRequestSchema = exports.manualAttendanceSchema = exports.CORRECTION_COLLECTION = exports.CORRECTION_MODEL = exports.ATTENDANCE_COLLECTION = exports.ATTENDANCE_MODEL = void 0;
const zod_1 = require("zod");
exports.ATTENDANCE_MODEL = 'AttendanceRecord';
exports.ATTENDANCE_COLLECTION = 'attendance_records';
exports.CORRECTION_MODEL = 'AttendanceCorrection';
exports.CORRECTION_COLLECTION = 'attendance_correction_requests';
exports.manualAttendanceSchema = zod_1.z.object({
    employeeId: zod_1.z.string().min(1),
    attendanceDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    clockInTime: zod_1.z.string().regex(/^\d{2}:\d{2}$/),
    clockOutTime: zod_1.z
        .string()
        .regex(/^\d{2}:\d{2}$/)
        .optional()
        .nullable(),
    reason: zod_1.z.string().trim().min(1, 'Reason is required'),
});
exports.correctionRequestSchema = zod_1.z.object({
    attendanceDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    issueType: zod_1.z.enum(['CLOCK_IN', 'CLOCK_OUT', 'BOTH']),
    requestedClockIn: zod_1.z.string().optional().nullable(),
    requestedClockOut: zod_1.z.string().optional().nullable(),
    reason: zod_1.z.string().trim().min(1, 'Reason is required'),
});
exports.correctionDecisionSchema = zod_1.z.object({
    decision: zod_1.z.enum(['APPROVED', 'REJECTED']),
});
//# sourceMappingURL=constants.js.map