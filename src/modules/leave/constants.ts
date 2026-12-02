import { z } from 'zod';

export const LEAVE_TYPE_MODEL = 'LeaveType';
export const LEAVE_TYPE_COLLECTION = 'leave_types';
export const LEAVE_BALANCE_MODEL = 'LeaveBalance';
export const LEAVE_BALANCE_COLLECTION = 'leave_balances';
export const LEAVE_REQUEST_MODEL = 'LeaveRequest';
export const LEAVE_REQUEST_COLLECTION = 'leave_requests';

export const leaveTypeBodySchema = z.object({
    code: z
        .string()
        .trim()
        .regex(/^[a-z0-9_]+$/, 'Id must contain lowercase letters, digits, or _'),
    name: z.string().trim().min(1),
    isPaid: z.boolean().default(true),
    daysPerYear: z.number().min(0).default(12),
    isUnlimited: z.boolean().default(false),
    accrualType: z.enum(['YEARLY', 'MONTHLY']).default('YEARLY'),
    prorateJoinersLeavers: z.boolean().default(true),
    carryForwardMaxDays: z.number().min(0).nullable().default(null),
    allowHalfDays: z.boolean().default(true),
    allowNegativeBalance: z.boolean().default(false),
});

export const applyLeaveSchema = z.object({
    leaveTypeId: z.string().min(1),
    durationType: z.enum(['FULL_DAY', 'FIRST_HALF', 'SECOND_HALF']).default('FULL_DAY'),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    reason: z.string().trim().min(1, 'Reason is required'),
});

export const leaveDecisionSchema = z.object({
    decision: z.enum(['APPROVED', 'REJECTED']),
});

export const adjustBalanceSchema = z.object({
    employeeId: z.string().min(1),
    leaveTypeId: z.string().min(1),
    leaveYear: z.number().int().default(2026),
    deltaDays: z.number(),
    reason: z.string().trim().min(1),
});

export const customQuotaSchema = z.object({
    employeeId: z.string().min(1),
    leaveYear: z.number().int().default(2026),
    quotas: z.record(z.string(), z.number().min(0).nullable()),
});
