"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalSearch = exports.getTeamSummary = exports.getEmployeeSummary = exports.getAdminSummary = void 0;
const roles_1 = require("../../../core/constants/roles");
const constants_1 = require("../../asset/constants");
const constants_2 = require("../../attendance/constants");
const constants_3 = require("../../audit/constants");
const constants_4 = require("../../document/constants");
const constants_5 = require("../../employee/constants");
const constants_6 = require("../../expense/constants");
const constants_7 = require("../../feedback/constants");
const constants_8 = require("../../hiring/constants");
const constants_9 = require("../../leave/constants");
const constants_10 = require("../../letter/constants");
const constants_11 = require("../../payroll/constants");
const constants_12 = require("../../performance/constants");
const service_1 = require("../../settings/service");
const constants_13 = require("../../user/constants");
const getAdminSummary = async ({ services, args }) => {
    const { db } = services;
    const isFinanceOnly = args.user.loginRole === roles_1.LoginRole.FINANCE;
    const todayStr = new Date().toISOString().slice(0, 10);
    const [[, totalAccounts], [, activeEmployees], [, todayAtt], [, pendingLeaves], [, pendingCorrections], [, pendingExpenses], [, pendingAssetReqs], [, pendingLetterReqs], [, openJobs], [, activeCandidates], [, latestRuns], [, recentAudits],] = await Promise.all([
        db.count(constants_13.MODEL),
        db.findMany(constants_5.MODEL, { status: 'ACTIVE' }, { limit: 1000 }),
        db.findMany(constants_2.ATTENDANCE_MODEL, { attendanceDate: todayStr }, { limit: 1000 }),
        db.count(constants_9.LEAVE_REQUEST_MODEL, { status: 'PENDING' }),
        db.count(constants_2.CORRECTION_MODEL, { status: 'PENDING' }),
        db.count(constants_6.EXPENSE_CLAIM_MODEL, { status: { $in: ['SUBMITTED', 'MANAGER_APPROVED'] } }),
        db.count(constants_1.ASSET_REQUEST_MODEL, { status: 'PENDING' }),
        db.count(constants_10.LETTER_REQUEST_MODEL, { status: 'PENDING' }),
        db.count(constants_8.JOB_MODEL, { status: 'OPEN' }),
        db.count(constants_8.CANDIDATE_MODEL, { stage: { $nin: ['HIRED', 'REJECTED'] } }),
        db.findMany(constants_11.PAYROLL_RUN_MODEL, {}, { sort: { year: -1, month: -1 }, limit: 1 }),
        isFinanceOnly
            ? Promise.resolve([null, []])
            : db.findMany(constants_3.MODEL, {}, { sort: { occurredAt: -1 }, limit: 6 }),
    ]);
    const presentToday = todayAtt.filter((a) => ['PRESENT', 'LATE', 'HALF_DAY'].includes(a.status)).length;
    const workingNow = todayAtt.filter((a) => a.clockIn && !a.clockOut).length;
    const onLeaveToday = todayAtt.filter((a) => a.status === 'ON_LEAVE').length;
    const deptCounts = new Map();
    for (const emp of activeEmployees) {
        const d = emp.department || 'General';
        deptCounts.set(d, (deptCounts.get(d) || 0) + 1);
    }
    return {
        portal: 'admin',
        viewerRole: args.user.loginRole,
        restrictedFinanceView: isFinanceOnly,
        capabilities: {
            canOnboard: !isFinanceOnly,
            canApproveLeave: !isFinanceOnly,
            canAccessSettings: !isFinanceOnly,
            canAccessAuditLog: !isFinanceOnly,
            canManagePayroll: true,
            canManageExpenses: true,
            canManageExits: true,
        },
        metrics: {
            totalAccounts,
            activeEmployeesCount: activeEmployees.length,
            presentToday,
            workingNow,
            onLeave: isFinanceOnly ? null : onLeaveToday,
            pendingLeaveRequests: isFinanceOnly ? null : pendingLeaves,
            pendingCorrections: isFinanceOnly ? null : pendingCorrections,
            pendingExpenseClaims: pendingExpenses,
            pendingAssetRequests: isFinanceOnly ? null : pendingAssetReqs,
            pendingLetterRequests: isFinanceOnly ? null : pendingLetterReqs,
            openJobs: isFinanceOnly ? null : openJobs,
            activeCandidates: isFinanceOnly ? null : activeCandidates,
        },
        latestPayrollRun: latestRuns[0] || null,
        departmentBreakdown: Array.from(deptCounts.entries()).map(([department, count]) => ({ department, count })),
        recentAuditLogs: recentAudits,
    };
};
exports.getAdminSummary = getAdminSummary;
const getEmployeeSummary = async ({ services, args }) => {
    const { db } = services;
    const settings = await (0, service_1.getSettings)();
    const todayStr = new Date().toISOString().slice(0, 10);
    const year = new Date().getFullYear();
    const [, emp] = await db.findOne(constants_5.MODEL, { userId: args.user.userId });
    const empId = emp ? String(emp._id) : null;
    if (!empId) {
        return {
            portal: 'employee',
            viewer: {
                fullName: args.user.fullName,
                employeeCode: args.user.employeeCode,
                loginRole: args.user.loginRole,
                isManager: args.user.isManager,
                isHiringManager: args.user.isHiringManager,
            },
            shiftPolicy: settings.attendance,
            todayAttendance: null,
            leaveBalances: [],
            pendingAckDocsCount: 0,
            latestPayslip: null,
            activeGoalsCount: 0,
            assignedAssetsCount: 0,
            recentPraise: [],
        };
    }
    const [[, todayAttendance], [, rawBalances], [, leaveTypes], [, myPendingLeaves], [, docs], [, paidRuns], [, goals], [, assetsCount], [, recentPraise],] = await Promise.all([
        db.findOne(constants_2.ATTENDANCE_MODEL, { employeeId: empId, attendanceDate: todayStr }),
        db.findMany(constants_9.LEAVE_BALANCE_MODEL, { employeeId: empId, leaveYear: year }, { limit: 20 }),
        db.findMany(constants_9.LEAVE_TYPE_MODEL, {}, { limit: 50 }),
        db.count(constants_9.LEAVE_REQUEST_MODEL, { employeeId: empId, status: 'PENDING' }),
        db.findMany(constants_4.MODEL, { isPublished: true, requiresAcknowledgement: true }, { limit: 100 }),
        db.findMany(constants_11.PAYROLL_RUN_MODEL, { status: 'PAID' }, { sort: { year: -1, month: -1 }, limit: 1 }),
        db.findMany(constants_12.GOAL_MODEL, { employeeId: empId, status: { $in: ['ON_TRACK', 'AT_RISK'] } }, { limit: 50 }),
        db.count(constants_1.ASSET_MODEL, { assignedToEmployeeId: empId, status: 'ASSIGNED' }),
        db.findMany(constants_7.MODEL, { visibility: 'PUBLIC' }, { sort: { createdAt: -1 }, limit: 4 }),
    ]);
    const typeMap = new Map(leaveTypes.map((t) => [String(t._id), t.name]));
    const leaveBalances = rawBalances.map((b) => ({
        _id: String(b._id),
        leaveTypeName: typeMap.get(b.leaveTypeId) || 'Leave',
        remainingDays: Number(((b.carriedIn || 0) + (b.accrued || 0) + (b.adjusted || 0) - (b.taken || 0) - (b.pending || 0)).toFixed(1)),
        usedDays: b.taken || 0,
    }));
    const pendingAckDocsCount = docs.filter((d) => !(d.acknowledgements || []).some((a) => a.userId === args.user.userId)).length;
    const latestRun = paidRuns[0];
    const slipItem = latestRun?.items?.find((i) => i.employeeId === empId && i.payslipReleased);
    return {
        portal: 'employee',
        viewer: {
            fullName: args.user.fullName,
            employeeCode: args.user.employeeCode,
            loginRole: args.user.loginRole,
            isManager: args.user.isManager,
            isHiringManager: args.user.isHiringManager,
        },
        shiftPolicy: settings.attendance,
        todayAttendance,
        leaveBalances,
        pendingLeaveCount: myPendingLeaves,
        pendingAckDocsCount,
        latestPayslip: slipItem
            ? { periodLabel: latestRun.periodLabel, currency: latestRun.currency, netPay: slipItem.netPay }
            : null,
        activeGoalsCount: goals.length,
        assignedAssetsCount: assetsCount,
        recentPraise,
    };
};
exports.getEmployeeSummary = getEmployeeSummary;
const getTeamSummary = async ({ services, args }) => {
    const { db } = services;
    const todayStr = new Date().toISOString().slice(0, 10);
    const [, myEmp] = await db.findOne(constants_5.MODEL, { userId: args.user.userId });
    const myEmpId = myEmp ? String(myEmp._id) : null;
    const [, directReports] = myEmpId
        ? await db.findMany(constants_5.MODEL, { managerId: myEmpId, status: 'ACTIVE' }, { limit: 200 })
        : [null, []];
    const reportIds = directReports.map((r) => String(r._id));
    if (reportIds.length === 0) {
        return {
            manager: args.user.fullName,
            employeeCode: args.user.employeeCode,
            directReports: [],
            pendingLeaveRequests: [],
            pendingExpenseClaims: [],
            teamGoals: [],
            teamOneOnOnes: [],
            teamReviews: [],
        };
    }
    const [[, todayAtt], [, pendingLeaves], [, pendingExpenses], [, teamGoals], [, teamOneOnOnes], [, teamReviews]] = await Promise.all([
        db.findMany(constants_2.ATTENDANCE_MODEL, { employeeId: { $in: reportIds }, attendanceDate: todayStr }, { limit: 200 }),
        db.findMany(constants_9.LEAVE_REQUEST_MODEL, { employeeId: { $in: reportIds }, status: 'PENDING' }, { sort: { createdAt: -1 }, limit: 100 }),
        db.findMany(constants_6.EXPENSE_CLAIM_MODEL, { employeeId: { $in: reportIds }, status: 'SUBMITTED' }, { sort: { createdAt: -1 }, limit: 100 }),
        db.findMany(constants_12.GOAL_MODEL, { employeeId: { $in: reportIds } }, { sort: { createdAt: -1 }, limit: 100 }),
        db.findMany(constants_12.ONE_ON_ONE_MODEL, { employeeId: { $in: reportIds } }, { sort: { meetingDate: -1 }, limit: 50 }),
        db.findMany(constants_12.REVIEW_MODEL, { employeeId: { $in: reportIds } }, { sort: { createdAt: -1 }, limit: 100 }),
    ]);
    const attMap = new Map(todayAtt.map((a) => [a.employeeId, a]));
    return {
        manager: args.user.fullName,
        employeeCode: args.user.employeeCode,
        directReports: directReports.map((r) => ({
            ...r,
            todayAttendance: attMap.get(String(r._id)) || null,
        })),
        pendingLeaveRequests: pendingLeaves,
        pendingExpenseClaims: pendingExpenses,
        teamGoals,
        teamOneOnOnes,
        teamReviews,
    };
};
exports.getTeamSummary = getTeamSummary;
const globalSearch = async ({ services, args }) => {
    const q = args.q?.trim();
    if (!q || q.length < 2) {
        return { employees: [], documents: [], jobs: [], assets: [] };
    }
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const isAdmin = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const [[, employees], [, documents], [, jobs], [, assets]] = await Promise.all([
        services.db.findMany(constants_5.MODEL, {
            status: 'ACTIVE',
            $or: [{ fullName: rx }, { employeeCode: rx }, { department: rx }, { designation: rx }],
        }, { fields: ['_id', 'employeeCode', 'fullName', 'department', 'designation'], limit: 6 }),
        services.db.findMany(constants_4.MODEL, { isPublished: true, $or: [{ title: rx }, { description: rx }] }, { fields: ['_id', 'title', 'category'], limit: 6 }),
        services.db.findMany(constants_8.JOB_MODEL, { status: 'OPEN', $or: [{ title: rx }, { jobCode: rx }, { department: rx }] }, { fields: ['_id', 'jobCode', 'title', 'department'], limit: 6 }),
        isAdmin
            ? services.db.findMany(constants_1.ASSET_MODEL, { $or: [{ assetTag: rx }, { name: rx }, { assignedToName: rx }] }, { fields: ['_id', 'assetTag', 'name', 'status'], limit: 6 })
            : Promise.resolve([null, []]),
    ]);
    return { employees, documents, jobs, assets };
};
exports.globalSearch = globalSearch;
//# sourceMappingURL=crud.js.map