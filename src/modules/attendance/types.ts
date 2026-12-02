import { Document } from 'mongoose';

export type AttendanceStatus = 'PRESENT' | 'LATE' | 'ABSENT' | 'HALF_DAY' | 'ON_LEAVE' | 'HOLIDAY';

export interface AttendanceRecordDocument extends Document {
    employeeId: string;
    attendanceDate: string;
    clockIn: Date | null;
    clockOut: Date | null;
    workedMinutes: number;
    status: AttendanceStatus;
    isCorrected: boolean;
    correctedByUserId: string | null;
    correctionReason: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface AttendanceCorrectionDocument extends Document {
    employeeId: string;
    attendanceDate: string;
    issueType: 'CLOCK_IN' | 'CLOCK_OUT' | 'BOTH';
    requestedClockIn: string | null;
    requestedClockOut: string | null;
    reason: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    reviewedByUserId: string | null;
    reviewedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface AttendanceBaseArgs {
    user: import('../../core/hooks').AuthContextUser;
}

export interface MyAttendanceArgs extends AttendanceBaseArgs {
    month?: string;
}

export interface CorrectionRequestArgs extends AttendanceBaseArgs {
    attendanceDate: string;
    issueType: 'CLOCK_IN' | 'CLOCK_OUT' | 'BOTH';
    requestedClockIn?: string | null;
    requestedClockOut?: string | null;
    reason: string;
}

export interface ListAttendanceArgs extends AttendanceBaseArgs {
    employeeId?: string;
    search?: string;
    from?: string;
    to?: string;
}

export interface ManualAttendanceArgs extends AttendanceBaseArgs {
    employeeId: string;
    attendanceDate: string;
    clockInTime: string;
    clockOutTime?: string | null;
    reason: string;
}

export interface CorrectionDecisionArgs extends AttendanceBaseArgs {
    id: string;
    decision: 'APPROVED' | 'REJECTED';
}

export interface AttendanceServices {
    db: import('../../core/database/client').MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    attendanceSrv: {
        clockIn: (
            p: import('../../lib/core').Props<AttendanceBaseArgs, AttendanceServices>,
        ) => Promise<AttendanceRecordDocument>;
        clockOut: (
            p: import('../../lib/core').Props<AttendanceBaseArgs, AttendanceServices>,
        ) => Promise<AttendanceRecordDocument>;
        getMyAttendance: (p: import('../../lib/core').Props<MyAttendanceArgs, AttendanceServices>) => Promise<unknown>;
        requestCorrection: (
            p: import('../../lib/core').Props<CorrectionRequestArgs, AttendanceServices>,
        ) => Promise<AttendanceCorrectionDocument>;
        listAdminAttendance: (
            p: import('../../lib/core').Props<ListAttendanceArgs, AttendanceServices>,
        ) => Promise<unknown>;
        adminUpsertAttendance: (
            p: import('../../lib/core').Props<ManualAttendanceArgs, AttendanceServices>,
        ) => Promise<AttendanceRecordDocument>;
        listCorrectionRequests: (
            p: import('../../lib/core').Props<AttendanceBaseArgs, AttendanceServices>,
        ) => Promise<unknown>;
        decideCorrectionRequest: (
            p: import('../../lib/core').Props<CorrectionDecisionArgs, AttendanceServices>,
        ) => Promise<AttendanceCorrectionDocument>;
        updatePolicy: (
            p: import('../../lib/core').Props<AttendanceBaseArgs, AttendanceServices> & { request: { body: unknown } },
        ) => Promise<unknown>;
    };
}
