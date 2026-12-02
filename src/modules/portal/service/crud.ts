import { FULL_ADMIN_ROLES, LoginRole } from '../../../core/constants/roles';
import { Props } from '../../../lib/core';
import { ASSET_MODEL, ASSET_REQUEST_MODEL } from '../../asset/constants';
import { AssetDocument } from '../../asset/types';
import { ATTENDANCE_MODEL, CORRECTION_MODEL } from '../../attendance/constants';
import { AttendanceRecordDocument } from '../../attendance/types';
import { MODEL as AUDIT_MODEL } from '../../audit/constants';
import { AuditLogDocument } from '../../audit/types';
import { MODEL as DOC_MODEL } from '../../document/constants';
import { CompanyDocumentItem } from '../../document/types';
import { MODEL as EMP_MODEL } from '../../employee/constants';
import { EmployeeDocument } from '../../employee/types';
import { EXPENSE_CLAIM_MODEL } from '../../expense/constants';
import { ExpenseClaimDocument } from '../../expense/types';
import { MODEL as FEEDBACK_MODEL } from '../../feedback/constants';
import { FeedbackDocument } from '../../feedback/types';
import { CANDIDATE_MODEL, JOB_MODEL } from '../../hiring/constants';
import { JobOpeningDocument } from '../../hiring/types';
import { LEAVE_BALANCE_MODEL, LEAVE_REQUEST_MODEL, LEAVE_TYPE_MODEL } from '../../leave/constants';
import { LeaveBalanceDocument, LeaveRequestDocument, LeaveTypeDocument } from '../../leave/types';
import { LETTER_REQUEST_MODEL } from '../../letter/constants';
import { PAYROLL_RUN_MODEL } from '../../payroll/constants';
import { PayrollRunDocument } from '../../payroll/types';
import { GOAL_MODEL, ONE_ON_ONE_MODEL, REVIEW_MODEL } from '../../performance/constants';
import { GoalDocument, OneOnOneDocument, PerformanceReviewDocument } from '../../performance/types';
import { getSettings } from '../../settings/service';
import { MODEL as USER_MODEL } from '../../user/constants';
import { PortalBaseArgs, PortalSearchArgs, PortalServices } from '../types';

export const getAdminSummary = async ({ services, args }: Props<PortalBaseArgs, PortalServices>) => {
    const { db } = services;
    const isFinanceOnly = args.user.loginRole === LoginRole.FINANCE;
    const todayStr = new Date().toISOString().slice(0, 10);

    const [
        [, totalAccounts],
        [, activeEmployees],
        [, todayAtt],
        [, pendingLeaves],
        [, pendingCorrections],
        [, pendingExpenses],
        [, pendingAssetReqs],
        [, pendingLetterReqs],
        [, openJobs],
        [, activeCandidates],
        [, latestRuns],
        [, recentAudits],
    ] = await Promise.all([
        db.count(USER_MODEL),
        db.findMany<EmployeeDocument>(EMP_MODEL, { status: 'ACTIVE' }, { limit: 1000 }),
        db.findMany<AttendanceRecordDocument>(ATTENDANCE_MODEL, { attendanceDate: todayStr }, { limit: 1000 }),
        db.count(LEAVE_REQUEST_MODEL, { status: 'PENDING' }),
        db.count(CORRECTION_MODEL, { status: 'PENDING' }),
        db.count(EXPENSE_CLAIM_MODEL, { status: { $in: ['SUBMITTED', 'MANAGER_APPROVED'] } }),
        db.count(ASSET_REQUEST_MODEL, { status: 'PENDING' }),
        db.count(LETTER_REQUEST_MODEL, { status: 'PENDING' }),
        db.count(JOB_MODEL, { status: 'OPEN' }),
        db.count(CANDIDATE_MODEL, { stage: { $nin: ['HIRED', 'REJECTED'] } }),
        db.findMany<PayrollRunDocument>(PAYROLL_RUN_MODEL, {}, { sort: { year: -1, month: -1 }, limit: 1 }),
        isFinanceOnly
            ? Promise.resolve([null, [] as AuditLogDocument[]] as [Error | null, AuditLogDocument[]])
            : db.findMany<AuditLogDocument>(AUDIT_MODEL, {}, { sort: { occurredAt: -1 }, limit: 6 }),
    ]);

    const presentToday = todayAtt.filter((a) => ['PRESENT', 'LATE', 'HALF_DAY'].includes(a.status)).length;
    const workingNow = todayAtt.filter((a) => a.clockIn && !a.clockOut).length;
    const onLeaveToday = todayAtt.filter((a) => a.status === 'ON_LEAVE').length;

    const deptCounts = new Map<string, number>();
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

export const getEmployeeSummary = async ({ services, args }: Props<PortalBaseArgs, PortalServices>) => {
    const { db } = services;
    const settings = await getSettings();
    const todayStr = new Date().toISOString().slice(0, 10);
    const year = new Date().getFullYear();

    const [, emp] = await db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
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

    const [
        [, todayAttendance],
        [, rawBalances],
        [, leaveTypes],
        [, myPendingLeaves],
        [, docs],
        [, paidRuns],
        [, goals],
        [, assetsCount],
        [, recentPraise],
    ] = await Promise.all([
        db.findOne<AttendanceRecordDocument>(ATTENDANCE_MODEL, { employeeId: empId, attendanceDate: todayStr }),
        db.findMany<LeaveBalanceDocument>(LEAVE_BALANCE_MODEL, { employeeId: empId, leaveYear: year }, { limit: 20 }),
        db.findMany<LeaveTypeDocument>(LEAVE_TYPE_MODEL, {}, { limit: 50 }),
        db.count(LEAVE_REQUEST_MODEL, { employeeId: empId, status: 'PENDING' }),
        db.findMany<CompanyDocumentItem>(
            DOC_MODEL,
            { isPublished: true, requiresAcknowledgement: true },
            { limit: 100 },
        ),
        db.findMany<PayrollRunDocument>(
            PAYROLL_RUN_MODEL,
            { status: 'PAID' },
            { sort: { year: -1, month: -1 }, limit: 1 },
        ),
        db.findMany<GoalDocument>(
            GOAL_MODEL,
            { employeeId: empId, status: { $in: ['ON_TRACK', 'AT_RISK'] } },
            { limit: 50 },
        ),
        db.count(ASSET_MODEL, { assignedToEmployeeId: empId, status: 'ASSIGNED' }),
        db.findMany<FeedbackDocument>(FEEDBACK_MODEL, { visibility: 'PUBLIC' }, { sort: { createdAt: -1 }, limit: 4 }),
    ]);

    const typeMap = new Map(leaveTypes.map((t) => [String(t._id), t.name]));
    const leaveBalances = rawBalances.map((b) => ({
        _id: String(b._id),
        leaveTypeName: typeMap.get(b.leaveTypeId) || 'Leave',
        remainingDays: Number(
            ((b.carriedIn || 0) + (b.accrued || 0) + (b.adjusted || 0) - (b.taken || 0) - (b.pending || 0)).toFixed(1),
        ),
        usedDays: b.taken || 0,
    }));

    const pendingAckDocsCount = docs.filter(
        (d) => !(d.acknowledgements || []).some((a) => a.userId === args.user.userId),
    ).length;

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

export const getTeamSummary = async ({ services, args }: Props<PortalBaseArgs, PortalServices>) => {
    const { db } = services;
    const todayStr = new Date().toISOString().slice(0, 10);
    const [, myEmp] = await db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
    const myEmpId = myEmp ? String(myEmp._id) : null;

    const [, directReports] = myEmpId
        ? await db.findMany<EmployeeDocument>(EMP_MODEL, { managerId: myEmpId, status: 'ACTIVE' }, { limit: 200 })
        : [null, [] as EmployeeDocument[]];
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

    const [[, todayAtt], [, pendingLeaves], [, pendingExpenses], [, teamGoals], [, teamOneOnOnes], [, teamReviews]] =
        await Promise.all([
            db.findMany<AttendanceRecordDocument>(
                ATTENDANCE_MODEL,
                { employeeId: { $in: reportIds }, attendanceDate: todayStr },
                { limit: 200 },
            ),
            db.findMany<LeaveRequestDocument>(
                LEAVE_REQUEST_MODEL,
                { employeeId: { $in: reportIds }, status: 'PENDING' },
                { sort: { createdAt: -1 }, limit: 100 },
            ),
            db.findMany<ExpenseClaimDocument>(
                EXPENSE_CLAIM_MODEL,
                { employeeId: { $in: reportIds }, status: 'SUBMITTED' },
                { sort: { createdAt: -1 }, limit: 100 },
            ),
            db.findMany<GoalDocument>(
                GOAL_MODEL,
                { employeeId: { $in: reportIds } },
                { sort: { createdAt: -1 }, limit: 100 },
            ),
            db.findMany<OneOnOneDocument>(
                ONE_ON_ONE_MODEL,
                { employeeId: { $in: reportIds } },
                { sort: { meetingDate: -1 }, limit: 50 },
            ),
            db.findMany<PerformanceReviewDocument>(
                REVIEW_MODEL,
                { employeeId: { $in: reportIds } },
                { sort: { createdAt: -1 }, limit: 100 },
            ),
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

export const globalSearch = async ({ services, args }: Props<PortalSearchArgs, PortalServices>) => {
    const q = args.q?.trim();
    if (!q || q.length < 2) {
        return { employees: [], documents: [], jobs: [], assets: [] };
    }
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const isAdmin = FULL_ADMIN_ROLES.includes(args.user.loginRole);

    const [[, employees], [, documents], [, jobs], [, assets]] = await Promise.all([
        services.db.findMany<EmployeeDocument>(
            EMP_MODEL,
            {
                status: 'ACTIVE',
                $or: [{ fullName: rx }, { employeeCode: rx }, { department: rx }, { designation: rx }],
            },
            { fields: ['_id', 'employeeCode', 'fullName', 'department', 'designation'], limit: 6 },
        ),
        services.db.findMany<CompanyDocumentItem>(
            DOC_MODEL,
            { isPublished: true, $or: [{ title: rx }, { description: rx }] },
            { fields: ['_id', 'title', 'category'], limit: 6 },
        ),
        services.db.findMany<JobOpeningDocument>(
            JOB_MODEL,
            { status: 'OPEN', $or: [{ title: rx }, { jobCode: rx }, { department: rx }] },
            { fields: ['_id', 'jobCode', 'title', 'department'], limit: 6 },
        ),
        isAdmin
            ? services.db.findMany<AssetDocument>(
                  ASSET_MODEL,
                  { $or: [{ assetTag: rx }, { name: rx }, { assignedToName: rx }] },
                  { fields: ['_id', 'assetTag', 'name', 'status'], limit: 6 },
              )
            : Promise.resolve([null, [] as AssetDocument[]] as [Error | null, AssetDocument[]]),
    ]);

    return { employees, documents, jobs, assets };
};
