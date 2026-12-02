import { FULL_ADMIN_ROLES } from '../../../core/constants/roles';
import { ConflictError, ForbiddenError, InternalServerError, NotFoundError, Props } from '../../../lib/core';
import { buildPdfBuffer } from '../../../utils/pdfHelper';
import { ASSET_MODEL } from '../../asset/constants';
import { AssetDocument } from '../../asset/types';
import { recordAudit } from '../../audit/service';
import { MODEL as EMP_MODEL } from '../../employee/constants';
import { EmployeeDocument } from '../../employee/types';
import { EMP_COMP_MODEL } from '../../payroll/constants';
import { EmployeeCompensationDocument } from '../../payroll/types';
import { getSettings } from '../../settings/service';
import { EXIT_MODEL } from '../constants';
import {
    ApproveExitArgs,
    ClearanceToggleArgs,
    ExitBaseArgs,
    ExitCaseDocument,
    ExitIdArgs,
    ExitServices,
    ResignArgs,
    SettleExitArgs,
} from '../types';

export const submitResignation = async ({ services, args }: Props<ResignArgs, ExitServices>) => {
    const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [, activeCase] = await services.db.findOne<ExitCaseDocument>(EXIT_MODEL, {
        employeeId: String(emp._id),
        status: { $in: ['SUBMITTED', 'APPROVED', 'CLEARANCE'] },
    });
    if (activeCase) {
        throw new ConflictError('An active exit request already exists for this employee', {
            key: 'err.exit.duplicate',
        });
    }

    const [, assignedAssets] = await services.db.findMany<AssetDocument>(ASSET_MODEL, {
        assignedToEmployeeId: String(emp._id),
        status: 'ASSIGNED',
    });

    const checklist = [
        {
            department: 'Manager',
            item: 'Knowledge transfer & documentation handover',
            cleared: false,
            clearedBy: null,
            clearedAt: null,
        },
        {
            department: 'IT / Assets',
            item:
                assignedAssets.length > 0
                    ? `Return ${assignedAssets.length} assigned asset(s): ${assignedAssets.map((a) => a.assetTag).join(', ')}`
                    : 'IT account & email access revocation',
            cleared: false,
            clearedBy: null,
            clearedAt: null,
        },
        {
            department: 'Finance',
            item: 'Verify outstanding expenses & salary advances',
            cleared: false,
            clearedBy: null,
            clearedAt: null,
        },
        {
            department: 'People & HR',
            item: 'Exit interview completed',
            cleared: false,
            clearedBy: null,
            clearedAt: null,
        },
    ];

    const [err, doc] = await services.db.insertOne<ExitCaseDocument>(EXIT_MODEL, {
        employeeId: String(emp._id),
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        department: emp.department,
        designation: emp.designation,
        joiningDate: emp.joiningDate,
        resignationDate: new Date().toISOString().slice(0, 10),
        lastWorkingDay: args.proposedLwd,
        reason: args.reason.trim(),
        exitType: args.exitType || 'RESIGNATION',
        status: 'SUBMITTED',
        clearanceChecklist: checklist,
    });
    if (err || !doc) {
        throw new InternalServerError('Failed to submit resignation', { cause: err, key: 'backend.exit.resign' });
    }
    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'exits',
        action: 'exit.resign',
        targetType: 'exit_case',
        targetId: String(doc._id),
        summary: `${emp.fullName} submitted ${doc.exitType.toLowerCase()} (proposed LWD: ${args.proposedLwd})`,
    });
    return doc;
};

export const getMyExit = async ({ services, args }: Props<ExitBaseArgs, ExitServices>) => {
    const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
    if (!emp) {
        return null;
    }
    const [, item] = await services.db.findOne<ExitCaseDocument>(
        EXIT_MODEL,
        { employeeId: String(emp._id) },
        { sort: { createdAt: -1 } },
    );
    return item;
};

export const listExits = async ({ services }: Props<ExitBaseArgs, ExitServices>) => {
    const [err, items] = await services.db.findMany<ExitCaseDocument>(
        EXIT_MODEL,
        {},
        { sort: { createdAt: -1 }, limit: 200 },
    );
    if (err) {
        throw new InternalServerError('Failed to list exit cases', { cause: err, key: 'backend.exit.list' });
    }
    return items;
};

export const approveExit = async ({ services, args }: Props<ApproveExitArgs, ExitServices>) => {
    await services.db.updateOne(
        EXIT_MODEL,
        { _id: args.id },
        { $set: { status: 'CLEARANCE', lastWorkingDay: args.lastWorkingDay } },
    );
    const [, updated] = await services.db.findById<ExitCaseDocument>(EXIT_MODEL, args.id);
    if (!updated) {
        throw new NotFoundError('Exit case not found', { key: 'err.exit.not-found' });
    }
    return updated;
};

export const toggleClearance = async ({ services, args }: Props<ClearanceToggleArgs, ExitServices>) => {
    const [, doc] = await services.db.findById<ExitCaseDocument>(EXIT_MODEL, args.id);
    if (!doc) {
        throw new NotFoundError('Exit case not found', { key: 'err.exit.not-found' });
    }
    const checklist = [...(doc.clearanceChecklist || [])];
    if (!checklist[args.itemIndex]) {
        throw new NotFoundError('Clearance item not found', { key: 'err.exit.clearance-not-found' });
    }
    checklist[args.itemIndex] = {
        ...checklist[args.itemIndex],
        cleared: args.cleared,
        clearedBy: args.cleared ? args.user.fullName : null,
        clearedAt: args.cleared ? new Date() : null,
    };
    await services.db.updateOne(EXIT_MODEL, { _id: args.id }, { $set: { clearanceChecklist: checklist } });
    const [, updated] = await services.db.findById<ExitCaseDocument>(EXIT_MODEL, args.id);
    return updated;
};

export const calculateAndSettle = async ({ services, args }: Props<SettleExitArgs, ExitServices>) => {
    const [, doc] = await services.db.findById<ExitCaseDocument>(EXIT_MODEL, args.id);
    if (!doc) {
        throw new NotFoundError('Exit case not found', { key: 'err.exit.not-found' });
    }
    const [, comp] = await services.db.findOne<EmployeeCompensationDocument>(EMP_COMP_MODEL, {
        employeeId: doc.employeeId,
    });
    const monthlyGross = comp?.monthlyGross || 5000;
    const dailyRate = monthlyGross / 30;

    const salaryAmount = Number((dailyRate * args.unpaidSalaryDays).toFixed(2));
    const leaveEncashmentAmount = Number((dailyRate * args.leaveEncashmentDays).toFixed(2));
    const bonusOrReimbursement = Number((args.bonusOrReimbursement || 0).toFixed(2));
    const noticeShortfallRecovery = Number((args.noticeShortfallRecovery || 0).toFixed(2));
    const assetRecovery = Number((args.assetRecovery || 0).toFixed(2));
    const netSettlementAmount = Number(
        (salaryAmount + leaveEncashmentAmount + bonusOrReimbursement - noticeShortfallRecovery - assetRecovery).toFixed(
            2,
        ),
    );

    const settlement = {
        unpaidSalaryDays: args.unpaidSalaryDays,
        salaryAmount,
        leaveEncashmentDays: args.leaveEncashmentDays,
        leaveEncashmentAmount,
        bonusOrReimbursement,
        noticeShortfallRecovery,
        assetRecovery,
        netSettlementAmount,
        calculatedAt: new Date(),
    };

    const settledAt = new Date();
    await services.db.updateOne(EXIT_MODEL, { _id: args.id }, { $set: { settlement, status: 'SETTLED', settledAt } });
    if (args.deactivateEmployee) {
        await services.db.updateOne(EMP_MODEL, { _id: doc.employeeId }, { $set: { status: 'INACTIVE' } });
    }

    const [, updated] = await services.db.findById<ExitCaseDocument>(EXIT_MODEL, args.id);
    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'exits',
        action: 'exit.settle',
        targetType: 'exit_case',
        targetId: args.id,
        summary: `Finalized F&F settlement for ${doc.employeeName} (Net: ${netSettlementAmount})`,
    });
    return updated;
};

export const generateSettlementPdf = async ({ services, args }: Props<ExitIdArgs, ExitServices>) => {
    const [, doc] = await services.db.findById<ExitCaseDocument>(EXIT_MODEL, args.id);
    if (!doc || !doc.settlement) {
        throw new NotFoundError('Settled F&F statement not found', { key: 'err.exit.settlement-not-found' });
    }
    const isAdmin = FULL_ADMIN_ROLES.includes(args.user.loginRole);
    if (!isAdmin) {
        const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
        if (!emp || String(emp._id) !== doc.employeeId) {
            throw new ForbiddenError('Unauthorized to view this settlement statement', { key: 'err.exit.forbidden' });
        }
    }

    const settings = await getSettings();
    const companyName = settings.company?.companyName || 'WorkDoo HRMS Inc.';
    const currency = settings.payroll?.currency || 'USD';
    const s = doc.settlement;

    const buffer = await buildPdfBuffer((pdf) => {
        pdf.fontSize(18).font('Helvetica-Bold').text(companyName);
        pdf.fontSize(12).font('Helvetica').text('Full & Final (F&F) Settlement Statement');
        pdf.moveDown(0.5);
        pdf.moveTo(50, pdf.y).lineTo(545, pdf.y).stroke();
        pdf.moveDown(1);

        pdf.fontSize(10).font('Helvetica-Bold').text(`${doc.employeeName} (${doc.employeeCode})`);
        pdf.font('Helvetica').text(`${doc.designation} · ${doc.department}`);
        pdf.text(`Resignation Date: ${doc.resignationDate}   |   Last Working Day: ${doc.lastWorkingDay}`);
        pdf.moveDown(1.2);

        pdf.fontSize(11).font('Helvetica-Bold').text('Payables & Credits');
        pdf.fontSize(10)
            .font('Helvetica')
            .text(`Unpaid Salary (${s.unpaidSalaryDays} days): ${currency} ${s.salaryAmount.toFixed(2)}`);
        pdf.text(`Leave Encashment (${s.leaveEncashmentDays} days): ${currency} ${s.leaveEncashmentAmount.toFixed(2)}`);
        pdf.text(`Bonuses / Reimbursements: ${currency} ${s.bonusOrReimbursement.toFixed(2)}`);
        pdf.moveDown(0.8);

        pdf.fontSize(11).font('Helvetica-Bold').text('Recoveries & Deductions');
        pdf.fontSize(10)
            .font('Helvetica')
            .text(`Notice Shortfall Recovery: -${currency} ${s.noticeShortfallRecovery.toFixed(2)}`);
        pdf.text(`Unreturned Asset Recovery: -${currency} ${s.assetRecovery.toFixed(2)}`);
        pdf.moveDown(1.2);

        pdf.fontSize(13)
            .font('Helvetica-Bold')
            .fillColor('#0f766e')
            .text(`Net F&F Payout: ${currency} ${s.netSettlementAmount.toFixed(2)}`);
    });

    return { filename: `fnf-${doc.employeeCode}.pdf`, buffer };
};
