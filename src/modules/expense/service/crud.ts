import { ADMIN_PORTAL_ROLES, FULL_ADMIN_ROLES, LoginRole } from '../../../core/constants/roles';
import { BadRequestError, ForbiddenError, InternalServerError, NotFoundError, Props } from '../../../lib/core';
import { recordAudit } from '../../audit/service';
import { MODEL as EMP_MODEL } from '../../employee/constants';
import { EmployeeDocument } from '../../employee/types';
import { EXPENSE_CLAIM_MODEL, SALARY_ADVANCE_MODEL } from '../constants';
import {
    DecideAdvanceArgs,
    DecideClaimArgs,
    ExpenseBaseArgs,
    ExpenseClaimDocument,
    ExpenseServices,
    ListAdvancesArgs,
    ListClaimsArgs,
    RequestAdvanceArgs,
    SalaryAdvanceDocument,
    SubmitClaimArgs,
} from '../types';

async function generateNextClaimNumber(services: ExpenseServices): Promise<string> {
    const [, total] = await services.db.count(EXPENSE_CLAIM_MODEL);
    let seq = total + 1;
    while (seq < total + 500) {
        const num = `EXP-${String(seq).padStart(4, '0')}`;
        const [, exists] = await services.db.findOne<ExpenseClaimDocument>(EXPENSE_CLAIM_MODEL, { claimNumber: num });
        if (!exists) {
            return num;
        }
        seq += 1;
    }
    return `EXP-${Date.now()}`;
}

export const getMyExpensesData = async ({ services, args }: Props<ExpenseBaseArgs, ExpenseServices>) => {
    const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [[, claims], [, advances]] = await Promise.all([
        services.db.findMany<ExpenseClaimDocument>(
            EXPENSE_CLAIM_MODEL,
            { employeeId: String(emp._id) },
            { sort: { createdAt: -1 }, limit: 100 },
        ),
        services.db.findMany<SalaryAdvanceDocument>(
            SALARY_ADVANCE_MODEL,
            { employeeId: String(emp._id) },
            { sort: { createdAt: -1 }, limit: 100 },
        ),
    ]);
    return { claims, advances };
};

export const submitExpenseClaim = async ({ services, args }: Props<SubmitClaimArgs, ExpenseServices>) => {
    const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }

    const totalAmount = Number(args.bills.reduce((sum, b) => sum + Number(b.amount || 0), 0).toFixed(2));
    if (totalAmount <= 0) {
        throw new BadRequestError('Expense claim total must be greater than zero', {
            key: 'err.expense.invalid-total',
        });
    }

    const claimNumber = await generateNextClaimNumber(services);
    const [err, doc] = await services.db.insertOne<ExpenseClaimDocument>(EXPENSE_CLAIM_MODEL, {
        claimNumber,
        employeeId: String(emp._id),
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        department: emp.department,
        title: args.title.trim(),
        currency: args.currency || 'USD',
        bills: args.bills,
        totalAmount,
        status: 'SUBMITTED',
    });
    if (err || !doc) {
        throw new InternalServerError('Failed to submit expense claim', { cause: err, key: 'backend.expense.create' });
    }
    return doc;
};

export const listExpenseClaims = async ({ services, args }: Props<ListClaimsArgs, ExpenseServices>) => {
    const filter: Record<string, unknown> = {};
    if (args.status) {
        filter.status = args.status;
    }
    if (args.search?.trim()) {
        const rx = new RegExp(args.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ claimNumber: rx }, { employeeName: rx }, { title: rx }, { department: rx }];
    }

    const isAdminOrFinance = ADMIN_PORTAL_ROLES.includes(args.user.loginRole);
    if (!isAdminOrFinance) {
        const [, mgrEmp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
        if (!mgrEmp) {
            return [];
        }
        const [, reports] = await services.db.findMany<EmployeeDocument>(
            EMP_MODEL,
            { managerId: String(mgrEmp._id) },
            { fields: ['_id'], limit: 500 },
        );
        filter.employeeId = { $in: reports.map((r) => String(r._id)) };
    }

    const [err, items] = await services.db.findMany<ExpenseClaimDocument>(EXPENSE_CLAIM_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new InternalServerError('Failed to query expense claims', { cause: err, key: 'backend.expense.list' });
    }
    return items;
};

export const decideExpenseClaim = async ({ services, args }: Props<DecideClaimArgs, ExpenseServices>) => {
    const [, claim] = await services.db.findById<ExpenseClaimDocument>(EXPENSE_CLAIM_MODEL, args.id);
    if (!claim) {
        throw new NotFoundError('Expense claim not found', { key: 'err.expense.not-found' });
    }

    const isFullAdmin = FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const isFinanceOrOwner = [LoginRole.FINANCE, LoginRole.OWNER, LoginRole.SYSTEM_ADMIN].includes(args.user.loginRole);
    const patch: Record<string, unknown> = {};

    if (args.action === 'MANAGER_APPROVE') {
        if (claim.status !== 'SUBMITTED') {
            throw new BadRequestError('Only submitted claims can pass Step 1 manager approval', {
                key: 'err.expense.invalid-state',
            });
        }
        if (!isFullAdmin) {
            const [[, myEmp], [, targetEmp]] = await Promise.all([
                services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId }),
                services.db.findById<EmployeeDocument>(EMP_MODEL, claim.employeeId),
            ]);
            if (!myEmp || !targetEmp || targetEmp.managerId !== String(myEmp._id)) {
                throw new ForbiddenError('Only the reporting manager or HR/Owner can complete Step 1 approval', {
                    key: 'err.expense.forbidden',
                });
            }
        }
        patch.status = 'MANAGER_APPROVED';
        patch.managerReviewedBy = args.user.fullName;
        patch.managerReviewedAt = new Date();
    } else if (args.action === 'FINANCE_APPROVE') {
        if (!isFinanceOrOwner) {
            throw new ForbiddenError('Only Finance or Owner can perform Step 2 approval', {
                key: 'err.expense.forbidden',
            });
        }
        if (claim.status !== 'MANAGER_APPROVED' && claim.status !== 'SUBMITTED') {
            throw new BadRequestError('Claim is not awaiting finance approval', { key: 'err.expense.invalid-state' });
        }
        patch.status = 'FINANCE_APPROVED';
        patch.financeReviewedBy = args.user.fullName;
        patch.financeReviewedAt = new Date();
    } else if (args.action === 'MARK_PAID') {
        if (!isFinanceOrOwner) {
            throw new ForbiddenError('Only Finance or Owner can disburse expense payouts', {
                key: 'err.expense.forbidden',
            });
        }
        if (claim.status !== 'FINANCE_APPROVED' && claim.status !== 'MANAGER_APPROVED') {
            throw new BadRequestError('Approve the claim before marking it paid', { key: 'err.expense.invalid-state' });
        }
        patch.status = 'PAID';
        patch.paymentReference = args.paymentReference || `PAY-${Date.now().toString().slice(-6)}`;
        patch.paidAt = new Date();
    } else {
        patch.status = 'REJECTED';
        patch.rejectionReason = args.note || 'Rejected by reviewer';
    }

    await services.db.updateOne(EXPENSE_CLAIM_MODEL, { _id: args.id }, { $set: patch });
    const [, updated] = await services.db.findById<ExpenseClaimDocument>(EXPENSE_CLAIM_MODEL, args.id);

    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'expenses',
        action: `expense.${args.action.toLowerCase()}`,
        targetType: 'expense_claim',
        targetId: args.id,
        summary: `${claim.claimNumber} (${claim.employeeName}) moved to ${String(patch.status)}`,
    });
    return updated;
};

export const requestSalaryAdvance = async ({ services, args }: Props<RequestAdvanceArgs, ExpenseServices>) => {
    const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const monthlyInstallment = Number((args.amount / Math.max(1, args.repaymentMonths)).toFixed(2));
    const [err, doc] = await services.db.insertOne<SalaryAdvanceDocument>(SALARY_ADVANCE_MODEL, {
        employeeId: String(emp._id),
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        amount: args.amount,
        currency: args.currency || 'USD',
        reason: args.reason.trim(),
        repaymentMonths: args.repaymentMonths,
        monthlyInstallment,
        remainingBalance: args.amount,
        status: 'PENDING',
    });
    if (err || !doc) {
        throw new InternalServerError('Failed to create salary advance request', {
            cause: err,
            key: 'backend.advance.create',
        });
    }
    return doc;
};

export const listSalaryAdvances = async ({ services, args }: Props<ListAdvancesArgs, ExpenseServices>) => {
    const filter = args.status ? { status: args.status } : {};
    const [err, items] = await services.db.findMany<SalaryAdvanceDocument>(SALARY_ADVANCE_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new InternalServerError('Failed to query salary advances', { cause: err, key: 'backend.advance.list' });
    }
    return items;
};

export const decideSalaryAdvance = async ({ services, args }: Props<DecideAdvanceArgs, ExpenseServices>) => {
    const [, adv] = await services.db.findById<SalaryAdvanceDocument>(SALARY_ADVANCE_MODEL, args.id);
    if (!adv) {
        throw new NotFoundError('Salary advance request not found', { key: 'err.advance.not-found' });
    }
    const patch: Record<string, unknown> = {
        status: args.decision,
        reviewedByName: args.user.fullName,
        reviewNote: args.reviewNote || null,
    };
    if (args.decision === 'DISBURSED') {
        patch.disbursedAt = new Date();
    }
    if (args.decision === 'SETTLED') {
        patch.remainingBalance = 0;
    }

    await services.db.updateOne(SALARY_ADVANCE_MODEL, { _id: args.id }, { $set: patch });
    const [, updated] = await services.db.findById<SalaryAdvanceDocument>(SALARY_ADVANCE_MODEL, args.id);

    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'expenses',
        action: 'advance.decision',
        targetType: 'salary_advance',
        targetId: args.id,
        summary: `Salary advance for ${adv.employeeName} marked ${args.decision}`,
    });
    return updated;
};
