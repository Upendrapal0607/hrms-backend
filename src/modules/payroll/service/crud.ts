import { FULL_ADMIN_ROLES, LoginRole } from '../../../core/constants/roles';
import { getModel } from '../../../core/database';
import { BadRequestError, ForbiddenError, InternalServerError, NotFoundError, Props } from '../../../lib/core';
import { buildPdfBuffer } from '../../../utils/pdfHelper';
import { ATTENDANCE_MODEL } from '../../attendance/constants';
import { AttendanceRecordDocument } from '../../attendance/types';
import { recordAudit } from '../../audit/service';
import { MODEL as EMP_MODEL } from '../../employee/constants';
import { EmployeeDocument } from '../../employee/types';
import { EXPENSE_CLAIM_MODEL, SALARY_ADVANCE_MODEL } from '../../expense/constants';
import { ExpenseClaimDocument, SalaryAdvanceDocument } from '../../expense/types';
import { LEAVE_REQUEST_MODEL, LEAVE_TYPE_MODEL } from '../../leave/constants';
import { LeaveRequestDocument, LeaveTypeDocument } from '../../leave/types';
import { getSettings } from '../../settings/service';
import { PayrollSettingsData } from '../../settings/types';
import { EMP_COMP_MODEL, PAYROLL_RUN_MODEL, TAX_DECL_MODEL } from '../constants';
import { computeProgressiveMonthlyTax, evaluatePayrollFormula, getCountryPackPresetData } from '../helper';
import {
    CompLineItem,
    CountryPackArgs,
    CreateRunArgs,
    EmployeeCompensationDocument,
    OneOffAdjustmentArgs,
    PayrollBaseArgs,
    PayrollRunDocument,
    PayrollRunItem,
    PayrollServices,
    PayrollWarning,
    PayslipPdfArgs,
    RunIdArgs,
    TaxDeclarationDocument,
    UpsertCompArgs,
    UpsertTaxDeclArgs,
} from '../types';

function buildMonthlyComponents(
    annualCtc: number,
    payrollSettings: PayrollSettingsData,
): {
    monthlyGross: number;
    components: CompLineItem[];
} {
    const monthlyCtc = Number((annualCtc / 12).toFixed(2));
    const vars: Record<string, number> = { CTC: annualCtc, MONTHLY_CTC: monthlyCtc, GROSS: monthlyCtc };
    const components: CompLineItem[] = [];

    for (const cfg of payrollSettings.components || []) {
        if (!cfg.active) {
            continue;
        }
        const amount = evaluatePayrollFormula(cfg.formula, vars);
        vars[cfg.code.toUpperCase()] = amount;
        components.push({
            code: cfg.code,
            name: cfg.name,
            kind: cfg.kind,
            amount,
        });
    }

    if (components.length === 0) {
        components.push({ code: 'BASIC', name: 'Base Salary', kind: 'EARNING', amount: monthlyCtc });
    }

    const monthlyGross = Number(
        components
            .filter((c) => c.kind === 'EARNING')
            .reduce((sum, c) => sum + c.amount, 0)
            .toFixed(2),
    );

    return { monthlyGross, components };
}

function daysInMonth(year: number, month: number): number {
    return new Date(year, month, 0).getDate();
}

export const getOverview = async ({ services }: Props<PayrollBaseArgs, PayrollServices>) => {
    const [settings, [, runs], [, emps], [, comps]] = await Promise.all([
        getSettings(),
        services.db.findMany<PayrollRunDocument>(PAYROLL_RUN_MODEL, {}, { sort: { year: -1, month: -1 }, limit: 12 }),
        services.db.findMany<EmployeeDocument>(EMP_MODEL, { status: 'ACTIVE' }, { limit: 1000 }),
        services.db.findMany<EmployeeCompensationDocument>(EMP_COMP_MODEL, {}, { limit: 1000 }),
    ]);

    const compSet = new Set(comps.map((c) => c.employeeId));
    const missingCompCount = emps.filter((e) => !compSet.has(String(e._id))).length;
    const missingBankCount = emps.filter((e) => !e.bank?.accountNumber).length;
    const latestRun = runs[0] || null;

    return {
        currency: settings.payroll.currency,
        countryPack: settings.payroll.countryPack,
        payDay: settings.payroll.payDay,
        activeEmployeesCount: emps.length,
        configuredCompCount: comps.length,
        readinessAlerts: [
            ...(missingCompCount > 0 ? [`${missingCompCount} active employee(s) missing CTC structure`] : []),
            ...(missingBankCount > 0 ? [`${missingBankCount} active employee(s) missing bank account details`] : []),
        ],
        latestRun,
        recentRuns: runs.slice(0, 6),
    };
};

export const listCompensations = async ({ services }: Props<PayrollBaseArgs, PayrollServices>) => {
    const [[, emps], [, comps]] = await Promise.all([
        services.db.findMany<EmployeeDocument>(
            EMP_MODEL,
            { status: 'ACTIVE' },
            { sort: { employeeCode: 1 }, limit: 1000 },
        ),
        services.db.findMany<EmployeeCompensationDocument>(EMP_COMP_MODEL, {}, { limit: 1000 }),
    ]);
    const compMap = new Map(comps.map((c) => [c.employeeId, c]));

    return emps.map((e) => {
        const comp = compMap.get(String(e._id));
        if (comp) {
            return comp;
        }
        return {
            _id: '',
            employeeId: String(e._id),
            employeeCode: e.employeeCode,
            employeeName: e.fullName,
            department: e.department,
            annualCtc: 0,
            monthlyGross: 0,
            taxRegimeId: 'default',
            effectiveFrom: new Date().toISOString().slice(0, 10),
            components: [],
            updatedByName: 'Unconfigured',
        } as unknown as EmployeeCompensationDocument;
    });
};

export const upsertCompensation = async ({ services, args }: Props<UpsertCompArgs, PayrollServices>) => {
    const [, emp] = await services.db.findById<EmployeeDocument>(EMP_MODEL, args.employeeId);
    if (!emp) {
        throw new NotFoundError('Employee not found', { key: 'err.employee.not-found' });
    }
    const settings = await getSettings();
    const { monthlyGross, components } = buildMonthlyComponents(args.annualCtc, settings.payroll);
    const effectiveFrom = args.effectiveFrom || new Date().toISOString().slice(0, 10);
    const regimeId = args.taxRegimeId || settings.payroll.taxRegimes[0]?.id || 'default';

    const [, existing] = await services.db.findOne<EmployeeCompensationDocument>(EMP_COMP_MODEL, {
        employeeId: String(emp._id),
    });

    if (existing) {
        await services.db.updateOne(
            EMP_COMP_MODEL,
            { _id: String(existing._id) },
            {
                $set: {
                    employeeCode: emp.employeeCode,
                    employeeName: emp.fullName,
                    department: emp.department,
                    annualCtc: args.annualCtc,
                    monthlyGross,
                    taxRegimeId: regimeId,
                    effectiveFrom,
                    components,
                    updatedByName: args.user.fullName,
                },
            },
        );
    } else {
        await services.db.insertOne<EmployeeCompensationDocument>(EMP_COMP_MODEL, {
            employeeId: String(emp._id),
            employeeCode: emp.employeeCode,
            employeeName: emp.fullName,
            department: emp.department,
            annualCtc: args.annualCtc,
            monthlyGross,
            taxRegimeId: regimeId,
            effectiveFrom,
            components,
            updatedByName: args.user.fullName,
        });
    }

    const [, saved] = await services.db.findOne<EmployeeCompensationDocument>(EMP_COMP_MODEL, {
        employeeId: String(emp._id),
    });
    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'payroll',
        action: 'payroll.compensation.upsert',
        targetType: 'employee_compensation',
        targetId: String(emp._id),
        summary: `Updated CTC for ${emp.fullName} to ${settings.payroll.currency} ${args.annualCtc}`,
    });
    return saved;
};

function recalculateRunTotals(run: { items: PayrollRunItem[] }): {
    totalGross: number;
    totalDeductions: number;
    totalNetPay: number;
    totalEmployerContrib: number;
} {
    let totalGross = 0;
    let totalDeductions = 0;
    let totalNetPay = 0;
    let totalEmployerContrib = 0;

    for (const item of run.items) {
        totalGross += item.grossPay;
        totalDeductions += item.totalDeductions;
        totalNetPay += item.netPay;
        totalEmployerContrib += item.employerContribs.reduce((s, c) => s + c.amount, 0);
    }

    return {
        totalGross: Number(totalGross.toFixed(2)),
        totalDeductions: Number(totalDeductions.toFixed(2)),
        totalNetPay: Number(totalNetPay.toFixed(2)),
        totalEmployerContrib: Number(totalEmployerContrib.toFixed(2)),
    };
}

export const createOrRefreshRun = async ({ services, args }: Props<CreateRunArgs, PayrollServices>) => {
    const periodLabel = `${args.year}-${String(args.month).padStart(2, '0')}`;
    const [, existingRun] = await services.db.findOne<PayrollRunDocument>(PAYROLL_RUN_MODEL, { periodLabel });
    if (existingRun && existingRun.status !== 'DRAFT') {
        throw new BadRequestError(
            `Payroll run ${periodLabel} is already ${existingRun.status} and cannot be overwritten`,
            {
                key: 'err.payroll.already-locked',
            },
        );
    }

    const settings = await getSettings();
    const totalDays = daysInMonth(args.year, args.month);
    const monthStart = `${periodLabel}-01`;
    const monthEnd = `${periodLabel}-${String(totalDays).padStart(2, '0')}`;

    const attendanceLocked = Boolean(
        settings.leave?.isLocked || (settings.attendance as { isLocked?: boolean })?.isLocked,
    );

    const prevMonth = args.month === 1 ? 12 : args.month - 1;
    const prevYear = args.month === 1 ? args.year - 1 : args.year;
    const prevPeriod = `${prevYear}-${String(prevMonth).padStart(2, '0')}`;

    const [
        [, emps],
        [, comps],
        [, prevRun],
        [, unpaidTypes],
        [, leaves],
        [, absences],
        [, advances],
        [, expenses],
        [, taxDecls],
    ] = await Promise.all([
        services.db.findMany<EmployeeDocument>(
            EMP_MODEL,
            { status: 'ACTIVE' },
            { sort: { employeeCode: 1 }, limit: 1000 },
        ),
        services.db.findMany<EmployeeCompensationDocument>(EMP_COMP_MODEL, {}, { limit: 1000 }),
        services.db.findOne<PayrollRunDocument>(PAYROLL_RUN_MODEL, { periodLabel: prevPeriod }),
        services.db.findMany<LeaveTypeDocument>(LEAVE_TYPE_MODEL, { isPaid: false }, { limit: 50 }),
        services.db.findMany<LeaveRequestDocument>(
            LEAVE_REQUEST_MODEL,
            { status: 'APPROVED', startDate: { $lte: monthEnd }, endDate: { $gte: monthStart } },
            { limit: 1000 },
        ),
        services.db.findMany<AttendanceRecordDocument>(
            ATTENDANCE_MODEL,
            { status: 'ABSENT', attendanceDate: { $gte: monthStart, $lte: monthEnd } },
            { limit: 2000 },
        ),
        services.db.findMany<SalaryAdvanceDocument>(
            SALARY_ADVANCE_MODEL,
            { status: 'DISBURSED', remainingBalance: { $gt: 0 } },
            { limit: 500 },
        ),
        services.db.findMany<ExpenseClaimDocument>(EXPENSE_CLAIM_MODEL, { status: 'FINANCE_APPROVED' }, { limit: 500 }),
        services.db.findMany<TaxDeclarationDocument>(TAX_DECL_MODEL, {}, { limit: 1000 }),
    ]);

    const compMap = new Map(comps.map((c) => [c.employeeId, c]));
    const prevNetMap = new Map((prevRun?.items || []).map((i) => [i.employeeId, i.netPay]));
    const unpaidTypeSet = new Set(unpaidTypes.map((t) => String(t._id)));
    const taxDeclMap = new Map(taxDecls.map((t) => [t.employeeId, t]));

    const warnings: PayrollWarning[] = [];
    const items: PayrollRunItem[] = [];

    for (const emp of emps) {
        const empId = String(emp._id);
        const comp = compMap.get(empId);
        if (!comp || comp.annualCtc <= 0) {
            warnings.push({
                employeeId: empId,
                employeeCode: emp.employeeCode,
                employeeName: emp.fullName,
                severity: 'ERROR',
                message: 'Missing CTC salary structure configuration',
            });
            continue;
        }
        if (!emp.bank?.accountNumber) {
            warnings.push({
                employeeId: empId,
                employeeCode: emp.employeeCode,
                employeeName: emp.fullName,
                severity: 'WARN',
                message: 'Missing bank account details for payout CSV',
            });
        }

        const empUnpaidLeaveDays = leaves
            .filter((l) => l.employeeId === empId && unpaidTypeSet.has(l.leaveTypeId))
            .reduce((sum, l) => sum + (l.totalDays || 0), 0);
        const empAbsentDays = settings.payroll.dockPayForAbsences
            ? absences.filter((a) => a.employeeId === empId).length
            : 0;

        const lopDays = Math.min(totalDays, Number((empUnpaidLeaveDays + empAbsentDays).toFixed(1)));
        const paidDays = Math.max(0, Number((totalDays - lopDays).toFixed(1)));
        const payFactor = totalDays > 0 ? paidDays / totalDays : 1;

        if (lopDays > 0) {
            warnings.push({
                employeeId: empId,
                employeeCode: emp.employeeCode,
                employeeName: emp.fullName,
                severity: 'WARN',
                message: `${lopDays} Loss-of-Pay (LOP) day(s) prorated`,
            });
        }

        const earnings = comp.components
            .filter((c) => c.kind === 'EARNING')
            .map((c) => ({
                code: c.code,
                name: c.name,
                amount: Number((c.amount * payFactor).toFixed(2)),
            }));

        const proratedGross = Number(earnings.reduce((s, e) => s + e.amount, 0).toFixed(2));
        const vars: Record<string, number> = {
            CTC: comp.annualCtc,
            MONTHLY_CTC: comp.annualCtc / 12,
            GROSS: proratedGross,
        };
        for (const e of earnings) {
            vars[e.code.toUpperCase()] = e.amount;
        }

        const deductions: { code: string; name: string; amount: number }[] = [];
        const employerContribs: { code: string; name: string; amount: number }[] = [];

        for (const stat of settings.payroll.statutory || []) {
            if (!stat.active) {
                continue;
            }
            const empAmt = evaluatePayrollFormula(stat.employeeFormula, vars);
            const empyrAmt = evaluatePayrollFormula(stat.employerFormula, vars);
            if (empAmt > 0) {
                deductions.push({ code: stat.code, name: stat.name, amount: empAmt });
            }
            if (empyrAmt > 0) {
                employerContribs.push({ code: stat.code, name: `${stat.name} (Employer)`, amount: empyrAmt });
            }
        }

        const regime =
            settings.payroll.taxRegimes.find((r) => r.id === comp.taxRegimeId) || settings.payroll.taxRegimes[0];
        const decl = taxDeclMap.get(empId);
        const declaredTotal = (decl?.sections || []).reduce((s, sec) => s + (sec.declaredAmount || 0), 0);
        const tdsMonthly =
            settings.payroll.taxMethod !== 'NONE'
                ? computeProgressiveMonthlyTax(proratedGross * 12, declaredTotal, regime)
                : 0;
        if (tdsMonthly > 0) {
            deductions.push({ code: 'TDS', name: 'Income Tax / TDS', amount: tdsMonthly });
        }

        const empAdvance = advances.find((a) => a.employeeId === empId);
        const advanceDeduction = empAdvance
            ? Number(Math.min(empAdvance.remainingBalance, empAdvance.monthlyInstallment).toFixed(2))
            : 0;
        if (advanceDeduction > 0) {
            deductions.push({ code: 'ADV_EMI', name: 'Salary Advance EMI', amount: advanceDeduction });
        }

        const reimbursementsAmount =
            settings.expenses?.payoutMode === 'PAYROLL'
                ? Number(
                      expenses
                          .filter((ex) => ex.employeeId === empId)
                          .reduce((s, ex) => s + ex.totalAmount, 0)
                          .toFixed(2),
                  )
                : 0;

        const existingLine = existingRun?.items?.find((i) => i.employeeId === empId);
        const oneOffAdjustments = existingLine?.oneOffAdjustments || [];
        const oneOffBonuses = oneOffAdjustments.filter((o) => o.kind === 'BONUS').reduce((s, o) => s + o.amount, 0);
        const oneOffDeductions = oneOffAdjustments
            .filter((o) => o.kind === 'DEDUCTION')
            .reduce((s, o) => s + o.amount, 0);

        const grossPay = Number((proratedGross + reimbursementsAmount + oneOffBonuses).toFixed(2));
        const totalDed = Number((deductions.reduce((s, d) => s + d.amount, 0) + oneOffDeductions).toFixed(2));
        const netPay = Math.max(0, Number((grossPay - totalDed).toFixed(2)));
        const prevNet = prevNetMap.get(empId) ?? null;
        const varianceAmount = prevNet !== null ? Number((netPay - prevNet).toFixed(2)) : 0;

        items.push({
            employeeId: empId,
            employeeCode: emp.employeeCode,
            employeeName: emp.fullName,
            department: emp.department,
            designation: emp.designation,
            workingDays: totalDays,
            paidDays,
            lopDays,
            earnings,
            deductions,
            employerContribs,
            oneOffAdjustments,
            reimbursementsAmount,
            advanceDeduction,
            tdsMonthly,
            grossPay,
            totalDeductions: totalDed,
            netPay,
            prevMonthNetPay: prevNet,
            varianceAmount,
            payslipReleased: false,
        });
    }

    const totals = recalculateRunTotals({ items });

    if (existingRun) {
        await services.db.updateOne(
            PAYROLL_RUN_MODEL,
            { _id: String(existingRun._id) },
            {
                $set: {
                    currency: settings.payroll.currency,
                    countryPack: settings.payroll.countryPack,
                    attendanceLocked,
                    warnings,
                    items,
                    ...totals,
                },
            },
        );
        const [, refreshed] = await services.db.findById<PayrollRunDocument>(
            PAYROLL_RUN_MODEL,
            String(existingRun._id),
        );
        return refreshed!;
    }

    const [err, created] = await services.db.insertOne<PayrollRunDocument>(PAYROLL_RUN_MODEL, {
        year: args.year,
        month: args.month,
        periodLabel,
        currency: settings.payroll.currency,
        countryPack: settings.payroll.countryPack,
        status: 'DRAFT',
        attendanceLocked,
        warnings,
        items,
        createdByName: args.user.fullName,
        ...totals,
    });
    if (err || !created) {
        throw new InternalServerError('Failed to create payroll run', {
            cause: err,
            key: 'backend.payroll.run.create',
        });
    }

    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'payroll',
        action: 'payroll.run.draft',
        targetType: 'payroll_run',
        targetId: String(created._id),
        summary: `Generated draft payroll run for ${periodLabel} (${items.length} employees)`,
    });
    return created;
};

export const listRuns = async ({ services }: Props<PayrollBaseArgs, PayrollServices>) => {
    const [err, runs] = await services.db.findMany<PayrollRunDocument>(
        PAYROLL_RUN_MODEL,
        {},
        { sort: { year: -1, month: -1 }, limit: 60 },
    );
    if (err) {
        throw new InternalServerError('Failed to list payroll runs', { cause: err, key: 'backend.payroll.runs' });
    }
    return runs;
};

export const getRunDetail = async ({ services, args }: Props<RunIdArgs, PayrollServices>) => {
    const [err, run] = await services.db.findById<PayrollRunDocument>(PAYROLL_RUN_MODEL, args.id);
    if (err || !run) {
        throw new NotFoundError('Payroll run not found', { key: 'err.payroll.run-not-found' });
    }
    return run;
};

export const addOneOffAdjustment = async ({ services, args }: Props<OneOffAdjustmentArgs, PayrollServices>) => {
    const [, run] = await services.db.findById<PayrollRunDocument>(PAYROLL_RUN_MODEL, args.id);
    if (!run) {
        throw new NotFoundError('Payroll run not found', { key: 'err.payroll.run-not-found' });
    }
    if (run.status !== 'DRAFT') {
        throw new BadRequestError('One-off adjustments are only allowed on DRAFT payroll runs', {
            key: 'err.payroll.not-draft',
        });
    }

    const items = [...run.items];
    const idx = items.findIndex((i) => i.employeeId === args.employeeId);
    if (idx < 0) {
        throw new NotFoundError('Employee is not part of this payroll run', { key: 'err.payroll.employee-not-in-run' });
    }

    const item = { ...items[idx] };
    item.oneOffAdjustments = [
        ...(item.oneOffAdjustments || []),
        { title: args.title, kind: args.kind, amount: args.amount },
    ];

    const baseEarnings = item.earnings.reduce((s, e) => s + e.amount, 0) + item.reimbursementsAmount;
    const baseDed = item.deductions.reduce((s, d) => s + d.amount, 0);
    const bonusSum = item.oneOffAdjustments.filter((o) => o.kind === 'BONUS').reduce((s, o) => s + o.amount, 0);
    const dedSum = item.oneOffAdjustments.filter((o) => o.kind === 'DEDUCTION').reduce((s, o) => s + o.amount, 0);

    item.grossPay = Number((baseEarnings + bonusSum).toFixed(2));
    item.totalDeductions = Number((baseDed + dedSum).toFixed(2));
    item.netPay = Math.max(0, Number((item.grossPay - item.totalDeductions).toFixed(2)));
    item.varianceAmount = item.prevMonthNetPay !== null ? Number((item.netPay - item.prevMonthNetPay).toFixed(2)) : 0;
    items[idx] = item;

    const totals = recalculateRunTotals({ items });
    await services.db.updateOne(PAYROLL_RUN_MODEL, { _id: args.id }, { $set: { items, ...totals } });
    const [, updated] = await services.db.findById<PayrollRunDocument>(PAYROLL_RUN_MODEL, args.id);
    return updated;
};

export const lockRun = async ({ services, args }: Props<RunIdArgs, PayrollServices>) => {
    const [, run] = await services.db.findById<PayrollRunDocument>(PAYROLL_RUN_MODEL, args.id);
    if (!run) {
        throw new NotFoundError('Payroll run not found', { key: 'err.payroll.run-not-found' });
    }
    if (run.status !== 'DRAFT') {
        throw new BadRequestError('Only DRAFT payroll runs can be locked', { key: 'err.payroll.invalid-state' });
    }

    await services.db.updateOne(
        PAYROLL_RUN_MODEL,
        { _id: args.id },
        { $set: { status: 'LOCKED', lockedAt: new Date() } },
    );
    const [, updated] = await services.db.findById<PayrollRunDocument>(PAYROLL_RUN_MODEL, args.id);

    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'payroll',
        action: 'payroll.run.lock',
        targetType: 'payroll_run',
        targetId: args.id,
        summary: `Locked payroll run ${run.periodLabel} (${run.currency} ${run.totalNetPay})`,
    });
    return updated;
};

export const markRunPaid = async ({ services, args }: Props<RunIdArgs, PayrollServices>) => {
    const [, run] = await services.db.findById<PayrollRunDocument>(PAYROLL_RUN_MODEL, args.id);
    if (!run) {
        throw new NotFoundError('Payroll run not found', { key: 'err.payroll.run-not-found' });
    }
    if (run.status !== 'LOCKED') {
        throw new BadRequestError('Lock the payroll run before marking it paid', { key: 'err.payroll.must-lock' });
    }

    const releasedItems = run.items.map((item) => ({ ...item, payslipReleased: true }));
    await services.db.updateOne(
        PAYROLL_RUN_MODEL,
        { _id: args.id },
        { $set: { status: 'PAID', paidAt: new Date(), items: releasedItems } },
    );

    // Amortize salary advance installments & mark payroll-mode expenses paid
    for (const item of releasedItems) {
        if (item.advanceDeduction > 0) {
            const [, adv] = await services.db.findOne<SalaryAdvanceDocument>(SALARY_ADVANCE_MODEL, {
                employeeId: item.employeeId,
                status: 'DISBURSED',
                remainingBalance: { $gt: 0 },
            });
            if (adv) {
                const nextBal = Math.max(0, Number((adv.remainingBalance - item.advanceDeduction).toFixed(2)));
                await services.db.updateOne(
                    SALARY_ADVANCE_MODEL,
                    { _id: String(adv._id) },
                    { $set: { remainingBalance: nextBal, status: nextBal === 0 ? 'SETTLED' : 'DISBURSED' } },
                );
            }
        }
        if (item.reimbursementsAmount > 0) {
            await services.db.updateMany(
                EXPENSE_CLAIM_MODEL,
                { employeeId: item.employeeId, status: 'FINANCE_APPROVED' },
                { $set: { status: 'PAID', paidAt: new Date(), paymentReference: `PAYROLL-${run.periodLabel}` } },
            );
        }
    }

    const [, updated] = await services.db.findById<PayrollRunDocument>(PAYROLL_RUN_MODEL, args.id);
    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'payroll',
        action: 'payroll.run.pay',
        targetType: 'payroll_run',
        targetId: args.id,
        summary: `Disbursed & released payslips for ${run.periodLabel}`,
    });
    return updated;
};

export const exportBankCsv = async ({ services, args }: Props<RunIdArgs, PayrollServices>) => {
    const [, run] = await services.db.findById<PayrollRunDocument>(PAYROLL_RUN_MODEL, args.id);
    if (!run) {
        throw new NotFoundError('Payroll run not found', { key: 'err.payroll.run-not-found' });
    }
    const [, emps] = await services.db.findMany<EmployeeDocument>(EMP_MODEL, {}, { limit: 1000 });
    const empMap = new Map(emps.map((e) => [String(e._id), e]));

    const lines = ['EmployeeCode,EmployeeName,BankName,AccountNumber,RoutingOrIFSC,Currency,NetPay'];
    for (const item of run.items) {
        const emp = empMap.get(item.employeeId);
        const bankName = (emp?.bank?.bankName || 'N/A').replace(/,/g, ' ');
        const acct = emp?.bank?.accountNumber || 'MISSING';
        const ifsc = emp?.bank?.ifscCode || 'N/A';
        lines.push(
            `${item.employeeCode},"${item.employeeName}","${bankName}",${acct},${ifsc},${run.currency},${item.netPay.toFixed(2)}`,
        );
    }

    return {
        filename: `bank-payout-${run.periodLabel}.csv`,
        buffer: Buffer.from(lines.join('\n'), 'utf8'),
    };
};

export const getMyPayslips = async ({ services, args }: Props<PayrollBaseArgs, PayrollServices>) => {
    const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [, runs] = await services.db.findMany<PayrollRunDocument>(
        PAYROLL_RUN_MODEL,
        { status: 'PAID' },
        { sort: { year: -1, month: -1 }, limit: 36 },
    );

    const empId = String(emp._id);
    const payslips = [];
    for (const run of runs) {
        const line = (run.items || []).find((i) => i.employeeId === empId && i.payslipReleased);
        if (line) {
            payslips.push({
                runId: String(run._id),
                periodLabel: run.periodLabel,
                year: run.year,
                month: run.month,
                currency: run.currency,
                paidAt: run.paidAt,
                ...line,
            });
        }
    }
    return payslips;
};

export const generatePayslipPdf = async ({ services, args }: Props<PayslipPdfArgs, PayrollServices>) => {
    const isAdminOrFinance = [LoginRole.SYSTEM_ADMIN, LoginRole.OWNER, LoginRole.FINANCE, ...FULL_ADMIN_ROLES].includes(
        args.user.loginRole,
    );

    if (!isAdminOrFinance) {
        const [, myEmp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
        if (!myEmp || String(myEmp._id) !== args.employeeId) {
            throw new ForbiddenError('You can only download your own payslip', { key: 'err.payslip.forbidden' });
        }
    }

    const [[, run], settings] = await Promise.all([
        services.db.findById<PayrollRunDocument>(PAYROLL_RUN_MODEL, args.runId),
        getSettings(),
    ]);
    if (!run) {
        throw new NotFoundError('Payroll run not found', { key: 'err.payroll.run-not-found' });
    }
    const line = (run.items || []).find((i) => i.employeeId === args.employeeId);
    if (!line) {
        throw new NotFoundError('Payslip entry not found for employee', { key: 'err.payslip.not-found' });
    }

    const companyName = settings.company?.companyName || 'WorkDoo HRMS Inc.';
    const buffer = await buildPdfBuffer((pdf) => {
        pdf.fontSize(18).font('Helvetica-Bold').fillColor('#1e293b').text(companyName);
        pdf.fontSize(12).font('Helvetica').fillColor('#475569').text(`Payslip for Period: ${run.periodLabel}`);
        pdf.moveDown(0.5);
        pdf.moveTo(50, pdf.y).lineTo(545, pdf.y).strokeColor('#cbd5e1').stroke();
        pdf.moveDown(1);

        pdf.fontSize(10)
            .font('Helvetica-Bold')
            .fillColor('#0f172a')
            .text(`${line.employeeName} (${line.employeeCode})`);
        pdf.font('Helvetica').text(`${line.designation} · ${line.department}`);
        pdf.text(`Working Days: ${line.workingDays}   |   Paid Days: ${line.paidDays}   |   LOP Days: ${line.lopDays}`);
        pdf.moveDown(1.2);

        pdf.fontSize(11).font('Helvetica-Bold').text('Earnings');
        pdf.moveDown(0.3);
        for (const e of line.earnings) {
            pdf.fontSize(10).font('Helvetica').text(`${e.name} (${e.code})`, { continued: true });
            pdf.text(`${run.currency} ${e.amount.toFixed(2)}`, { align: 'right' });
        }
        if (line.reimbursementsAmount > 0) {
            pdf.text('Expense Reimbursements', { continued: true });
            pdf.text(`${run.currency} ${line.reimbursementsAmount.toFixed(2)}`, { align: 'right' });
        }
        for (const b of line.oneOffAdjustments.filter((o) => o.kind === 'BONUS')) {
            pdf.text(`Bonus: ${b.title}`, { continued: true });
            pdf.text(`${run.currency} ${b.amount.toFixed(2)}`, { align: 'right' });
        }
        pdf.moveDown(1);

        pdf.fontSize(11).font('Helvetica-Bold').text('Deductions');
        pdf.moveDown(0.3);
        if (line.deductions.length === 0 && line.oneOffAdjustments.filter((o) => o.kind === 'DEDUCTION').length === 0) {
            pdf.fontSize(10).font('Helvetica').text('None');
        } else {
            for (const d of line.deductions) {
                pdf.fontSize(10).font('Helvetica').text(`${d.name} (${d.code})`, { continued: true });
                pdf.text(`${run.currency} ${d.amount.toFixed(2)}`, { align: 'right' });
            }
            for (const d of line.oneOffAdjustments.filter((o) => o.kind === 'DEDUCTION')) {
                pdf.fontSize(10).font('Helvetica').text(d.title, { continued: true });
                pdf.text(`${run.currency} ${d.amount.toFixed(2)}`, { align: 'right' });
            }
        }
        pdf.moveDown(1.5);
        pdf.moveTo(50, pdf.y).lineTo(545, pdf.y).strokeColor('#cbd5e1').stroke();
        pdf.moveDown(0.8);

        pdf.fontSize(11)
            .font('Helvetica-Bold')
            .text(`Gross Pay: ${run.currency} ${line.grossPay.toFixed(2)}`);
        pdf.text(`Total Deductions: ${run.currency} ${line.totalDeductions.toFixed(2)}`);
        pdf.fontSize(13)
            .fillColor('#0f766e')
            .text(`Net Take-Home Pay: ${run.currency} ${line.netPay.toFixed(2)}`);
    });

    return { filename: `payslip-${run.periodLabel}-${line.employeeCode}.pdf`, buffer };
};

export const getMyTaxDeclaration = async ({ services, args }: Props<PayrollBaseArgs, PayrollServices>) => {
    const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [settings, [, decl]] = await Promise.all([
        getSettings(),
        services.db.findOne<TaxDeclarationDocument>(TAX_DECL_MODEL, { employeeId: String(emp._id) }),
    ]);
    return {
        regimes: settings.payroll.taxRegimes,
        declaration: decl || {
            financialYear: '2026-27',
            regimeId: settings.payroll.taxRegimes[0]?.id || 'default',
            sections: [
                { code: '80C', label: 'Retirement / Savings Investments', declaredAmount: 0, approvedAmount: 0 },
                { code: '80D', label: 'Medical Insurance Premiums', declaredAmount: 0, approvedAmount: 0 },
                { code: 'HRA', label: 'House Rent Exemption', declaredAmount: 0, approvedAmount: 0 },
            ],
            status: 'SUBMITTED',
        },
    };
};

export const upsertMyTaxDeclaration = async ({ services, args }: Props<UpsertTaxDeclArgs, PayrollServices>) => {
    const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const empId = String(emp._id);
    const sections = args.sections.map((s) => ({ ...s, approvedAmount: s.declaredAmount }));
    const [, existing] = await services.db.findOne<TaxDeclarationDocument>(TAX_DECL_MODEL, { employeeId: empId });

    if (existing) {
        await services.db.updateOne(
            TAX_DECL_MODEL,
            { _id: String(existing._id) },
            { $set: { financialYear: args.financialYear, regimeId: args.regimeId, sections, status: 'SUBMITTED' } },
        );
    } else {
        await services.db.insertOne<TaxDeclarationDocument>(TAX_DECL_MODEL, {
            employeeId: empId,
            employeeCode: emp.employeeCode,
            employeeName: emp.fullName,
            financialYear: args.financialYear,
            regimeId: args.regimeId,
            sections,
            status: 'SUBMITTED',
        });
    }
    const [, saved] = await services.db.findOne<TaxDeclarationDocument>(TAX_DECL_MODEL, { employeeId: empId });
    return saved;
};

export const getCountryPackPreset = ({ args }: Props<CountryPackArgs, PayrollServices>) => {
    return Promise.resolve(getCountryPackPresetData(args.code));
};

export async function seedDefaultPayroll(): Promise<void> {
    const CompModel = getModel<EmployeeCompensationDocument>(EMP_COMP_MODEL);
    const count = await CompModel.countDocuments().exec();
    if (count > 0) {
        return;
    }
    const EmployeeModel = getModel<EmployeeDocument>(EMP_MODEL);
    const settings = await getSettings();
    const emps = await EmployeeModel.find({ status: 'ACTIVE' }).lean().exec();
    for (const emp of emps) {
        const ctc = emp.employeeCode === 'EMP001' ? 120000 : emp.employeeCode === 'EMP002' ? 96000 : 78000;
        const { monthlyGross, components } = buildMonthlyComponents(ctc, settings.payroll);
        await CompModel.create({
            employeeId: String(emp._id),
            employeeCode: emp.employeeCode,
            employeeName: emp.fullName,
            department: emp.department,
            annualCtc: ctc,
            monthlyGross,
            taxRegimeId: settings.payroll.taxRegimes[0]?.id || 'default',
            effectiveFrom: emp.joiningDate || '2026-01-01',
            components,
            updatedByName: 'System Seed',
        });
    }
}
