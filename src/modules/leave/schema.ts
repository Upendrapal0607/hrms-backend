import { Schema } from 'mongoose';
import {
    LEAVE_BALANCE_COLLECTION,
    LEAVE_BALANCE_MODEL,
    LEAVE_REQUEST_COLLECTION,
    LEAVE_REQUEST_MODEL,
    LEAVE_TYPE_COLLECTION,
    LEAVE_TYPE_MODEL,
} from './constants';
import { LeaveBalanceDocument, LeaveRequestDocument, LeaveTypeDocument } from './types';

const leaveTypeSch = new Schema<LeaveTypeDocument>(
    {
        code: { type: String, required: true, unique: true, lowercase: true, trim: true },
        name: { type: String, required: true, trim: true },
        isPaid: { type: Boolean, default: true },
        daysPerYear: { type: Number, default: 12 },
        isUnlimited: { type: Boolean, default: false },
        accrualType: { type: String, enum: ['YEARLY', 'MONTHLY'], default: 'YEARLY' },
        prorateJoinersLeavers: { type: Boolean, default: true },
        carryForwardMaxDays: { type: Number, default: null },
        allowHalfDays: { type: Boolean, default: true },
        allowNegativeBalance: { type: Boolean, default: false },
        isArchived: { type: Boolean, default: false },
    },
    { collection: LEAVE_TYPE_COLLECTION, timestamps: true },
);

const leaveBalanceSch = new Schema<LeaveBalanceDocument>(
    {
        employeeId: { type: String, required: true, index: true },
        leaveTypeId: { type: String, required: true, index: true },
        leaveYear: { type: Number, required: true, index: true },
        customQuota: { type: Number, default: null },
        carriedIn: { type: Number, default: 0 },
        accrued: { type: Number, default: 0 },
        adjusted: { type: Number, default: 0 },
        taken: { type: Number, default: 0 },
        pending: { type: Number, default: 0 },
        adjustments: { type: Schema.Types.Mixed, default: [] },
    },
    { collection: LEAVE_BALANCE_COLLECTION, timestamps: true },
);
leaveBalanceSch.index({ employeeId: 1, leaveTypeId: 1, leaveYear: 1 }, { unique: true });

const leaveRequestSch = new Schema<LeaveRequestDocument>(
    {
        employeeId: { type: String, required: true, index: true },
        leaveTypeId: { type: String, required: true },
        leaveYear: { type: Number, required: true },
        startDate: { type: String, required: true },
        endDate: { type: String, required: true },
        durationType: {
            type: String,
            enum: ['FULL_DAY', 'FIRST_HALF', 'SECOND_HALF'],
            default: 'FULL_DAY',
        },
        totalDays: { type: Number, required: true },
        reason: { type: String, required: true },
        status: {
            type: String,
            enum: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'],
            default: 'PENDING',
            index: true,
        },
        reviewedByUserId: { type: String, default: null },
        reviewedAt: { type: Date, default: null },
        cancelledByUserId: { type: String, default: null },
    },
    { collection: LEAVE_REQUEST_COLLECTION, timestamps: true },
);

export const leaveTypeSchema = { model: LEAVE_TYPE_MODEL, schema: leaveTypeSch };
export const leaveBalanceSchema = { model: LEAVE_BALANCE_MODEL, schema: leaveBalanceSch };
export const leaveRequestSchema = { model: LEAVE_REQUEST_MODEL, schema: leaveRequestSch };
