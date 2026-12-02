"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSettlementPdf = exports.calculateAndSettle = exports.toggleClearance = exports.approveExit = exports.listExits = exports.getMyExit = exports.submitResignation = void 0;
const roles_1 = require("../../../core/constants/roles");
const core_1 = require("../../../lib/core");
const pdfHelper_1 = require("../../../utils/pdfHelper");
const constants_1 = require("../../asset/constants");
const service_1 = require("../../audit/service");
const constants_2 = require("../../employee/constants");
const constants_3 = require("../../payroll/constants");
const service_2 = require("../../settings/service");
const constants_4 = require("../constants");
const submitResignation = async ({ services, args }) => {
    const [, emp] = await services.db.findOne(constants_2.MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new core_1.NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [, activeCase] = await services.db.findOne(constants_4.EXIT_MODEL, {
        employeeId: String(emp._id),
        status: { $in: ['SUBMITTED', 'APPROVED', 'CLEARANCE'] },
    });
    if (activeCase) {
        throw new core_1.ConflictError('An active exit request already exists for this employee', {
            key: 'err.exit.duplicate',
        });
    }
    const [, assignedAssets] = await services.db.findMany(constants_1.ASSET_MODEL, {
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
            item: assignedAssets.length > 0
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
    const [err, doc] = await services.db.insertOne(constants_4.EXIT_MODEL, {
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
        throw new core_1.InternalServerError('Failed to submit resignation', { cause: err, key: 'backend.exit.resign' });
    }
    await (0, service_1.recordAudit)({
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
exports.submitResignation = submitResignation;
const getMyExit = async ({ services, args }) => {
    const [, emp] = await services.db.findOne(constants_2.MODEL, { userId: args.user.userId });
    if (!emp) {
        return null;
    }
    const [, item] = await services.db.findOne(constants_4.EXIT_MODEL, { employeeId: String(emp._id) }, { sort: { createdAt: -1 } });
    return item;
};
exports.getMyExit = getMyExit;
const listExits = async ({ services }) => {
    const [err, items] = await services.db.findMany(constants_4.EXIT_MODEL, {}, { sort: { createdAt: -1 }, limit: 200 });
    if (err) {
        throw new core_1.InternalServerError('Failed to list exit cases', { cause: err, key: 'backend.exit.list' });
    }
    return items;
};
exports.listExits = listExits;
const approveExit = async ({ services, args }) => {
    await services.db.updateOne(constants_4.EXIT_MODEL, { _id: args.id }, { $set: { status: 'CLEARANCE', lastWorkingDay: args.lastWorkingDay } });
    const [, updated] = await services.db.findById(constants_4.EXIT_MODEL, args.id);
    if (!updated) {
        throw new core_1.NotFoundError('Exit case not found', { key: 'err.exit.not-found' });
    }
    return updated;
};
exports.approveExit = approveExit;
const toggleClearance = async ({ services, args }) => {
    const [, doc] = await services.db.findById(constants_4.EXIT_MODEL, args.id);
    if (!doc) {
        throw new core_1.NotFoundError('Exit case not found', { key: 'err.exit.not-found' });
    }
    const checklist = [...(doc.clearanceChecklist || [])];
    if (!checklist[args.itemIndex]) {
        throw new core_1.NotFoundError('Clearance item not found', { key: 'err.exit.clearance-not-found' });
    }
    checklist[args.itemIndex] = {
        ...checklist[args.itemIndex],
        cleared: args.cleared,
        clearedBy: args.cleared ? args.user.fullName : null,
        clearedAt: args.cleared ? new Date() : null,
    };
    await services.db.updateOne(constants_4.EXIT_MODEL, { _id: args.id }, { $set: { clearanceChecklist: checklist } });
    const [, updated] = await services.db.findById(constants_4.EXIT_MODEL, args.id);
    return updated;
};
exports.toggleClearance = toggleClearance;
const calculateAndSettle = async ({ services, args }) => {
    const [, doc] = await services.db.findById(constants_4.EXIT_MODEL, args.id);
    if (!doc) {
        throw new core_1.NotFoundError('Exit case not found', { key: 'err.exit.not-found' });
    }
    const [, comp] = await services.db.findOne(constants_3.EMP_COMP_MODEL, {
        employeeId: doc.employeeId,
    });
    const monthlyGross = comp?.monthlyGross || 5000;
    const dailyRate = monthlyGross / 30;
    const salaryAmount = Number((dailyRate * args.unpaidSalaryDays).toFixed(2));
    const leaveEncashmentAmount = Number((dailyRate * args.leaveEncashmentDays).toFixed(2));
    const bonusOrReimbursement = Number((args.bonusOrReimbursement || 0).toFixed(2));
    const noticeShortfallRecovery = Number((args.noticeShortfallRecovery || 0).toFixed(2));
    const assetRecovery = Number((args.assetRecovery || 0).toFixed(2));
    const netSettlementAmount = Number((salaryAmount + leaveEncashmentAmount + bonusOrReimbursement - noticeShortfallRecovery - assetRecovery).toFixed(2));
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
    await services.db.updateOne(constants_4.EXIT_MODEL, { _id: args.id }, { $set: { settlement, status: 'SETTLED', settledAt } });
    if (args.deactivateEmployee) {
        await services.db.updateOne(constants_2.MODEL, { _id: doc.employeeId }, { $set: { status: 'INACTIVE' } });
    }
    const [, updated] = await services.db.findById(constants_4.EXIT_MODEL, args.id);
    await (0, service_1.recordAudit)({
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
exports.calculateAndSettle = calculateAndSettle;
const generateSettlementPdf = async ({ services, args }) => {
    const [, doc] = await services.db.findById(constants_4.EXIT_MODEL, args.id);
    if (!doc || !doc.settlement) {
        throw new core_1.NotFoundError('Settled F&F statement not found', { key: 'err.exit.settlement-not-found' });
    }
    const isAdmin = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    if (!isAdmin) {
        const [, emp] = await services.db.findOne(constants_2.MODEL, { userId: args.user.userId });
        if (!emp || String(emp._id) !== doc.employeeId) {
            throw new core_1.ForbiddenError('Unauthorized to view this settlement statement', { key: 'err.exit.forbidden' });
        }
    }
    const settings = await (0, service_2.getSettings)();
    const companyName = settings.company?.companyName || 'WorkDoo HRMS Inc.';
    const currency = settings.payroll?.currency || 'USD';
    const s = doc.settlement;
    const buffer = await (0, pdfHelper_1.buildPdfBuffer)((pdf) => {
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
exports.generateSettlementPdf = generateSettlementPdf;
//# sourceMappingURL=crud.js.map