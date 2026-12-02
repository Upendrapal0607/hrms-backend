import { z } from 'zod';

export const ATTENDANCE_MODEL = 'AttendanceRecord';
export const ATTENDANCE_COLLECTION = 'attendance_records';
export const CORRECTION_MODEL = 'AttendanceCorrection';
export const CORRECTION_COLLECTION = 'attendance_correction_requests';

export const manualAttendanceSchema = z.object({
    employeeId: z.string().min(1),
    attendanceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    clockInTime: z.string().regex(/^\d{2}:\d{2}$/),
    clockOutTime: z
        .string()
        .regex(/^\d{2}:\d{2}$/)
        .optional()
        .nullable(),
    reason: z.string().trim().min(1, 'Reason is required'),
});

export const correctionRequestSchema = z.object({
    attendanceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    issueType: z.enum(['CLOCK_IN', 'CLOCK_OUT', 'BOTH']),
    requestedClockIn: z.string().optional().nullable(),
    requestedClockOut: z.string().optional().nullable(),
    reason: z.string().trim().min(1, 'Reason is required'),
});

export const correctionDecisionSchema = z.object({
    decision: z.enum(['APPROVED', 'REJECTED']),
});
