"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.customQuotaSchema = exports.adjustBalanceSchema = exports.leaveDecisionSchema = exports.applyLeaveSchema = exports.leaveTypeBodySchema = exports.LEAVE_REQUEST_COLLECTION = exports.LEAVE_REQUEST_MODEL = exports.LEAVE_BALANCE_COLLECTION = exports.LEAVE_BALANCE_MODEL = exports.LEAVE_TYPE_COLLECTION = exports.LEAVE_TYPE_MODEL = void 0;
const zod_1 = require("zod");
exports.LEAVE_TYPE_MODEL = 'LeaveType';
exports.LEAVE_TYPE_COLLECTION = 'leave_types';
exports.LEAVE_BALANCE_MODEL = 'LeaveBalance';
exports.LEAVE_BALANCE_COLLECTION = 'leave_balances';
exports.LEAVE_REQUEST_MODEL = 'LeaveRequest';
exports.LEAVE_REQUEST_COLLECTION = 'leave_requests';
exports.leaveTypeBodySchema = zod_1.z.object({
    code: zod_1.z
        .string()
        .trim()
        .regex(/^[a-z0-9_]+$/, 'Id must contain lowercase letters, digits, or _'),
    name: zod_1.z.string().trim().min(1),
    isPaid: zod_1.z.boolean().default(true),
    daysPerYear: zod_1.z.number().min(0).default(12),
    isUnlimited: zod_1.z.boolean().default(false),
    accrualType: zod_1.z.enum(['YEARLY', 'MONTHLY']).default('YEARLY'),
    prorateJoinersLeavers: zod_1.z.boolean().default(true),
    carryForwardMaxDays: zod_1.z.number().min(0).nullable().default(null),
    allowHalfDays: zod_1.z.boolean().default(true),
    allowNegativeBalance: zod_1.z.boolean().default(false),
});
exports.applyLeaveSchema = zod_1.z.object({
    leaveTypeId: zod_1.z.string().min(1),
    durationType: zod_1.z.enum(['FULL_DAY', 'FIRST_HALF', 'SECOND_HALF']).default('FULL_DAY'),
    startDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    reason: zod_1.z.string().trim().min(1, 'Reason is required'),
});
exports.leaveDecisionSchema = zod_1.z.object({
    decision: zod_1.z.enum(['APPROVED', 'REJECTED']),
});
exports.adjustBalanceSchema = zod_1.z.object({
    employeeId: zod_1.z.string().min(1),
    leaveTypeId: zod_1.z.string().min(1),
    leaveYear: zod_1.z.number().int().default(2026),
    deltaDays: zod_1.z.number(),
    reason: zod_1.z.string().trim().min(1),
});
exports.customQuotaSchema = zod_1.z.object({
    employeeId: zod_1.z.string().min(1),
    leaveYear: zod_1.z.number().int().default(2026),
    quotas: zod_1.z.record(zod_1.z.string(), zod_1.z.number().min(0).nullable()),
});
//# sourceMappingURL=constants.js.map