import { Document } from 'mongoose';

export interface LeaveTypeDocument extends Document {
    code: string;
    name: string;
    isPaid: boolean;
    daysPerYear: number;
    isUnlimited: boolean;
    accrualType: 'YEARLY' | 'MONTHLY';
    prorateJoinersLeavers: boolean;
    carryForwardMaxDays: number | null;
    allowHalfDays: boolean;
    allowNegativeBalance: boolean;
    isArchived: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface LeaveBalanceDocument extends Document {
    employeeId: string;
    leaveTypeId: string;
    leaveYear: number;
    customQuota: number | null;
    carriedIn: number;
    accrued: number;
    adjusted: number;
    taken: number;
    pending: number;
    adjustments: Array<{
        deltaDays: number;
        reason: string;
        adjustedByUserId: string;
        createdAt: string;
    }>;
    createdAt: Date;
    updatedAt: Date;
}

export interface LeaveRequestDocument extends Document {
    employeeId: string;
    leaveTypeId: string;
    leaveYear: number;
    startDate: string;
    endDate: string;
    durationType: 'FULL_DAY' | 'FIRST_HALF' | 'SECOND_HALF';
    totalDays: number;
    reason: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
    reviewedByUserId: string | null;
    reviewedAt: Date | null;
    cancelledByUserId: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface LeaveBaseArgs {
    user: import('../../core/hooks').AuthContextUser;
}

export interface ListLeaveTypesArgs extends LeaveBaseArgs {
    includeArchived?: boolean;
}

export interface CreateLeaveTypeArgs extends LeaveBaseArgs {
    code: string;
    name: string;
    isPaid: boolean;
    daysPerYear: number;
    isUnlimited: boolean;
    accrualType: 'YEARLY' | 'MONTHLY';
    prorateJoinersLeavers: boolean;
    carryForwardMaxDays: number | null;
    allowHalfDays: boolean;
    allowNegativeBalance: boolean;
}

export interface UpdateLeaveTypeArgs extends LeaveBaseArgs {
    id: string;
}

export interface MyLeaveArgs extends LeaveBaseArgs {
    year?: number;
}

export interface ApplyLeaveArgs extends LeaveBaseArgs {
    leaveTypeId: string;
    durationType: 'FULL_DAY' | 'FIRST_HALF' | 'SECOND_HALF';
    startDate: string;
    endDate: string;
    reason: string;
}

export interface ListLeaveRequestsArgs extends LeaveBaseArgs {
    status?: string;
    leaveTypeId?: string;
    search?: string;
}

export interface DecideLeaveArgs extends LeaveBaseArgs {
    id: string;
    decision: 'APPROVED' | 'REJECTED';
}

export interface LeaveIdArgs extends LeaveBaseArgs {
    id: string;
}

export interface ListBalancesArgs extends LeaveBaseArgs {
    year?: number;
    leaveTypeId?: string;
}

export interface AdjustBalanceArgs extends LeaveBaseArgs {
    employeeId: string;
    leaveTypeId: string;
    leaveYear: number;
    deltaDays: number;
    reason: string;
}

export interface ExportBalancesArgs extends LeaveBaseArgs {
    year?: number;
}

export interface LeaveServices {
    db: import('../../core/database/client').MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    leaveSrv: {
        listLeaveTypes: (
            p: import('../../lib/core').Props<ListLeaveTypesArgs, LeaveServices>,
        ) => Promise<LeaveTypeDocument[]>;
        createLeaveType: (
            p: import('../../lib/core').Props<CreateLeaveTypeArgs, LeaveServices>,
        ) => Promise<LeaveTypeDocument>;
        updateLeaveType: (
            p: import('../../lib/core').Props<UpdateLeaveTypeArgs, LeaveServices> & { request: { body: unknown } },
        ) => Promise<LeaveTypeDocument>;
        getMyLeaveData: (p: import('../../lib/core').Props<MyLeaveArgs, LeaveServices>) => Promise<unknown>;
        applyLeave: (p: import('../../lib/core').Props<ApplyLeaveArgs, LeaveServices>) => Promise<LeaveRequestDocument>;
        listAdminLeaveRequests: (
            p: import('../../lib/core').Props<ListLeaveRequestsArgs, LeaveServices>,
        ) => Promise<unknown>;
        decideLeaveRequest: (
            p: import('../../lib/core').Props<DecideLeaveArgs, LeaveServices>,
        ) => Promise<LeaveRequestDocument>;
        cancelLeaveRequest: (
            p: import('../../lib/core').Props<LeaveIdArgs, LeaveServices>,
        ) => Promise<LeaveRequestDocument>;
        listAdminLeaveBalances: (
            p: import('../../lib/core').Props<ListBalancesArgs, LeaveServices>,
        ) => Promise<unknown>;
        exportLeaveBalancesXlsx: (
            p: import('../../lib/core').Props<ExportBalancesArgs, LeaveServices>,
        ) => Promise<Buffer>;
        adjustLeaveBalance: (
            p: import('../../lib/core').Props<AdjustBalanceArgs, LeaveServices>,
        ) => Promise<LeaveBalanceDocument>;
    };
}
