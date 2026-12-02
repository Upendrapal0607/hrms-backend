import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export type ExpenseCategory = 'TRAVEL' | 'MEALS' | 'LODGING' | 'EQUIPMENT' | 'SOFTWARE' | 'TRAINING' | 'OTHER';
export type ExpenseClaimStatus = 'SUBMITTED' | 'MANAGER_APPROVED' | 'FINANCE_APPROVED' | 'PAID' | 'REJECTED';

export interface ExpenseBillLine {
    billDate: string;
    category: ExpenseCategory;
    description: string;
    amount: number;
    receiptFileId?: string | null;
}

export interface ExpenseClaimDocument extends Document {
    claimNumber: string;
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    department: string;
    title: string;
    currency: string;
    bills: ExpenseBillLine[];
    totalAmount: number;
    status: ExpenseClaimStatus;
    managerReviewedBy: string | null;
    managerReviewedAt: Date | null;
    financeReviewedBy: string | null;
    financeReviewedAt: Date | null;
    paymentReference: string | null;
    paidAt: Date | null;
    rejectionReason: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export type SalaryAdvanceStatus = 'PENDING' | 'APPROVED' | 'DISBURSED' | 'SETTLED' | 'REJECTED';

export interface SalaryAdvanceDocument extends Document {
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    amount: number;
    currency: string;
    reason: string;
    repaymentMonths: number;
    monthlyInstallment: number;
    remainingBalance: number;
    status: SalaryAdvanceStatus;
    reviewedByName: string | null;
    reviewNote: string | null;
    disbursedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface ExpenseBaseArgs {
    user: AuthContextUser;
}

export interface SubmitClaimArgs extends ExpenseBaseArgs {
    title: string;
    currency: string;
    bills: ExpenseBillLine[];
}

export interface ListClaimsArgs extends ExpenseBaseArgs {
    status?: string;
    search?: string;
}

export interface DecideClaimArgs extends ExpenseBaseArgs {
    id: string;
    action: 'MANAGER_APPROVE' | 'FINANCE_APPROVE' | 'MARK_PAID' | 'REJECT';
    note?: string;
    paymentReference?: string;
}

export interface RequestAdvanceArgs extends ExpenseBaseArgs {
    amount: number;
    currency: string;
    reason: string;
    repaymentMonths: number;
}

export interface ListAdvancesArgs extends ExpenseBaseArgs {
    status?: string;
}

export interface DecideAdvanceArgs extends ExpenseBaseArgs {
    id: string;
    decision: 'APPROVED' | 'DISBURSED' | 'SETTLED' | 'REJECTED';
    reviewNote?: string;
}

export interface ExpenseServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    expenseSrv: {
        getMyExpensesData: (p: Props<ExpenseBaseArgs, ExpenseServices>) => Promise<unknown>;
        submitExpenseClaim: (p: Props<SubmitClaimArgs, ExpenseServices>) => Promise<ExpenseClaimDocument>;
        listExpenseClaims: (p: Props<ListClaimsArgs, ExpenseServices>) => Promise<ExpenseClaimDocument[]>;
        decideExpenseClaim: (p: Props<DecideClaimArgs, ExpenseServices>) => Promise<ExpenseClaimDocument | null>;
        requestSalaryAdvance: (p: Props<RequestAdvanceArgs, ExpenseServices>) => Promise<SalaryAdvanceDocument>;
        listSalaryAdvances: (p: Props<ListAdvancesArgs, ExpenseServices>) => Promise<SalaryAdvanceDocument[]>;
        decideSalaryAdvance: (p: Props<DecideAdvanceArgs, ExpenseServices>) => Promise<SalaryAdvanceDocument | null>;
    };
}
