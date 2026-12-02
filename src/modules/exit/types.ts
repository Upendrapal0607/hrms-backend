import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export type ExitType = 'RESIGNATION' | 'TERMINATION' | 'RETIREMENT' | 'CONTRACT_END';
export type ExitStatus = 'SUBMITTED' | 'APPROVED' | 'CLEARANCE' | 'SETTLED' | 'WITHDRAWN';

export interface ClearanceItem {
    department: string;
    item: string;
    cleared: boolean;
    clearedBy: string | null;
    clearedAt: Date | null;
}

export interface SettlementSummary {
    unpaidSalaryDays: number;
    salaryAmount: number;
    leaveEncashmentDays: number;
    leaveEncashmentAmount: number;
    bonusOrReimbursement: number;
    noticeShortfallRecovery: number;
    assetRecovery: number;
    netSettlementAmount: number;
    calculatedAt: Date;
}

export interface ExitCaseDocument extends Document {
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    department: string;
    designation: string;
    joiningDate: string;
    resignationDate: string;
    lastWorkingDay: string;
    reason: string;
    exitType: ExitType;
    status: ExitStatus;
    clearanceChecklist: ClearanceItem[];
    settlement: SettlementSummary | null;
    settledAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface ExitBaseArgs {
    user: AuthContextUser;
}

export interface ResignArgs extends ExitBaseArgs {
    reason: string;
    proposedLwd: string;
    exitType?: ExitType;
}

export interface ExitIdArgs extends ExitBaseArgs {
    id: string;
}

export interface ApproveExitArgs extends ExitBaseArgs {
    id: string;
    lastWorkingDay: string;
}

export interface ClearanceToggleArgs extends ExitBaseArgs {
    id: string;
    itemIndex: number;
    cleared: boolean;
}

export interface SettleExitArgs extends ExitBaseArgs {
    id: string;
    unpaidSalaryDays: number;
    leaveEncashmentDays: number;
    bonusOrReimbursement?: number;
    noticeShortfallRecovery?: number;
    assetRecovery?: number;
    deactivateEmployee?: boolean;
}

export interface ExitServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    exitSrv: {
        submitResignation: (p: Props<ResignArgs, ExitServices>) => Promise<ExitCaseDocument>;
        getMyExit: (p: Props<ExitBaseArgs, ExitServices>) => Promise<ExitCaseDocument | null>;
        listExits: (p: Props<ExitBaseArgs, ExitServices>) => Promise<ExitCaseDocument[]>;
        approveExit: (p: Props<ApproveExitArgs, ExitServices>) => Promise<ExitCaseDocument | null>;
        toggleClearance: (p: Props<ClearanceToggleArgs, ExitServices>) => Promise<ExitCaseDocument | null>;
        calculateAndSettle: (p: Props<SettleExitArgs, ExitServices>) => Promise<ExitCaseDocument | null>;
        generateSettlementPdf: (p: Props<ExitIdArgs, ExitServices>) => Promise<{ filename: string; buffer: Buffer }>;
    };
}
