import { Schema } from 'mongoose';
import { ATTENDANCE_COLLECTION, ATTENDANCE_MODEL, CORRECTION_COLLECTION, CORRECTION_MODEL } from './constants';
import { AttendanceCorrectionDocument, AttendanceRecordDocument } from './types';

const recordSch = new Schema<AttendanceRecordDocument>(
    {
        employeeId: { type: String, required: true, index: true },
        attendanceDate: { type: String, required: true, index: true },
        clockIn: { type: Date, default: null },
        clockOut: { type: Date, default: null },
        workedMinutes: { type: Number, default: 0 },
        status: {
            type: String,
            enum: ['PRESENT', 'LATE', 'ABSENT', 'HALF_DAY', 'ON_LEAVE', 'HOLIDAY'],
            default: 'PRESENT',
        },
        isCorrected: { type: Boolean, default: false },
        correctedByUserId: { type: String, default: null },
        correctionReason: { type: String, default: null },
    },
    {
        collection: ATTENDANCE_COLLECTION,
        timestamps: true,
    },
);
recordSch.index({ employeeId: 1, attendanceDate: 1 }, { unique: true });

const correctionSch = new Schema<AttendanceCorrectionDocument>(
    {
        employeeId: { type: String, required: true, index: true },
        attendanceDate: { type: String, required: true },
        issueType: { type: String, enum: ['CLOCK_IN', 'CLOCK_OUT', 'BOTH'], required: true },
        requestedClockIn: { type: String, default: null },
        requestedClockOut: { type: String, default: null },
        reason: { type: String, required: true },
        status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
        reviewedByUserId: { type: String, default: null },
        reviewedAt: { type: Date, default: null },
    },
    {
        collection: CORRECTION_COLLECTION,
        timestamps: true,
    },
);

export const attendanceRecordSchema = {
    model: ATTENDANCE_MODEL,
    schema: recordSch,
};

export const attendanceCorrectionSchema = {
    model: CORRECTION_MODEL,
    schema: correctionSch,
};
