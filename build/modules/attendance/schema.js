"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attendanceCorrectionSchema = exports.attendanceRecordSchema = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = require("./constants");
const recordSch = new mongoose_1.Schema({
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
}, {
    collection: constants_1.ATTENDANCE_COLLECTION,
    timestamps: true,
});
recordSch.index({ employeeId: 1, attendanceDate: 1 }, { unique: true });
const correctionSch = new mongoose_1.Schema({
    employeeId: { type: String, required: true, index: true },
    attendanceDate: { type: String, required: true },
    issueType: { type: String, enum: ['CLOCK_IN', 'CLOCK_OUT', 'BOTH'], required: true },
    requestedClockIn: { type: String, default: null },
    requestedClockOut: { type: String, default: null },
    reason: { type: String, required: true },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
    reviewedByUserId: { type: String, default: null },
    reviewedAt: { type: Date, default: null },
}, {
    collection: constants_1.CORRECTION_COLLECTION,
    timestamps: true,
});
exports.attendanceRecordSchema = {
    model: constants_1.ATTENDANCE_MODEL,
    schema: recordSch,
};
exports.attendanceCorrectionSchema = {
    model: constants_1.CORRECTION_MODEL,
    schema: correctionSch,
};
//# sourceMappingURL=schema.js.map