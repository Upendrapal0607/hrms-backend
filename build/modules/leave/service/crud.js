"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.exportLeaveBalancesXlsx = exports.adjustLeaveBalance = exports.listAdminLeaveBalances = exports.listAdminLeaveRequests = exports.cancelLeaveRequest = exports.decideLeaveRequest = exports.applyLeave = exports.getMyLeaveData = exports.updateLeaveType = exports.createLeaveType = exports.listLeaveTypes = void 0;
exports.seedDefaultLeaveTypes = seedDefaultLeaveTypes;
exports.ensureBalancesForEmployee = ensureBalancesForEmployee;
const XLSX = __importStar(require("xlsx"));
const roles_1 = require("../../../core/constants/roles");
const database_1 = require("../../../core/database");
const core_1 = require("../../../lib/core");
const service_1 = require("../../audit/service");
const constants_1 = require("../../employee/constants");
const constants_2 = require("../../holiday/constants");
const service_2 = require("../../settings/service");
const constants_3 = require("../constants");
async function seedDefaultLeaveTypes() {
    const LeaveTypeModel = (0, database_1.getModel)(constants_3.LEAVE_TYPE_MODEL);
    const count = await LeaveTypeModel.countDocuments().exec();
    if (count > 0) {
        return;
    }
    await LeaveTypeModel.insertMany([
        {
            code: 'casual',
            name: 'Casual',
            isPaid: true,
            daysPerYear: 12,
            isUnlimited: false,
            accrualType: 'MONTHLY',
            prorateJoinersLeavers: true,
            carryForwardMaxDays: 0,
            allowHalfDays: true,
            allowNegativeBalance: false,
        },
        {
            code: 'sick',
            name: 'Sick',
            isPaid: true,
            daysPerYear: 8,
            isUnlimited: false,
            accrualType: 'YEARLY',
            prorateJoinersLeavers: true,
            carryForwardMaxDays: 0,
            allowHalfDays: true,
            allowNegativeBalance: false,
        },
        {
            code: 'earned',
            name: 'Earned',
            isPaid: true,
            daysPerYear: 15,
            isUnlimited: false,
            accrualType: 'MONTHLY',
            prorateJoinersLeavers: true,
            carryForwardMaxDays: 30,
            allowHalfDays: true,
            allowNegativeBalance: false,
        },
        {
            code: 'maternity',
            name: 'Maternity',
            isPaid: true,
            daysPerYear: 98,
            isUnlimited: false,
            accrualType: 'YEARLY',
            prorateJoinersLeavers: false,
            carryForwardMaxDays: 0,
            allowHalfDays: false,
            allowNegativeBalance: false,
        },
        {
            code: 'paternity',
            name: 'Paternity',
            isPaid: true,
            daysPerYear: 5,
            isUnlimited: false,
            accrualType: 'YEARLY',
            prorateJoinersLeavers: false,
            carryForwardMaxDays: 0,
            allowHalfDays: false,
            allowNegativeBalance: false,
        },
        {
            code: 'comp_off',
            name: 'Comp-off',
            isPaid: true,
            daysPerYear: 0,
            isUnlimited: false,
            accrualType: 'YEARLY',
            prorateJoinersLeavers: false,
            carryForwardMaxDays: null,
            allowHalfDays: true,
            allowNegativeBalance: false,
        },
        {
            code: 'unpaid',
            name: 'Unpaid',
            isPaid: false,
            daysPerYear: 0,
            isUnlimited: true,
            accrualType: 'YEARLY',
            prorateJoinersLeavers: false,
            carryForwardMaxDays: 0,
            allowHalfDays: true,
            allowNegativeBalance: true,
        },
    ]);
}
async function fetchLeaveTypes(includeArchived = false) {
    await seedDefaultLeaveTypes();
    const LeaveTypeModel = (0, database_1.getModel)(constants_3.LEAVE_TYPE_MODEL);
    return LeaveTypeModel.find(includeArchived ? {} : { isArchived: false })
        .sort({ createdAt: 1 })
        .lean()
        .exec();
}
const listLeaveTypes = ({ args }) => fetchLeaveTypes(Boolean(args.includeArchived));
exports.listLeaveTypes = listLeaveTypes;
const createLeaveType = async ({ args }) => {
    await seedDefaultLeaveTypes();
    const LeaveTypeModel = (0, database_1.getModel)(constants_3.LEAVE_TYPE_MODEL);
    const exists = await LeaveTypeModel.findOne({ code: args.code.toLowerCase() }).lean().exec();
    if (exists) {
        throw new core_1.ConflictError(`Leave type with Id "${args.code}" already exists`, {
            cause: args.code,
            key: 'backend.leave.type-conflict',
        });
    }
    const created = await LeaveTypeModel.create({
        code: args.code,
        name: args.name,
        isPaid: args.isPaid,
        daysPerYear: args.daysPerYear,
        isUnlimited: args.isUnlimited,
        accrualType: args.accrualType,
        prorateJoinersLeavers: args.prorateJoinersLeavers,
        carryForwardMaxDays: args.carryForwardMaxDays,
        allowHalfDays: args.allowHalfDays,
        allowNegativeBalance: args.allowNegativeBalance,
    });
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'leave',
        action: 'leave.type.create',
        targetType: 'leaveType',
        targetId: created.code,
        summary: `Created leave type "${created.name}"`,
    });
    return created;
};
exports.createLeaveType = createLeaveType;
const updateLeaveType = async ({ args, request, }) => {
    const payload = { ...(request.body || {}) };
    delete payload.code;
    const LeaveTypeModel = (0, database_1.getModel)(constants_3.LEAVE_TYPE_MODEL);
    const updated = await LeaveTypeModel.findByIdAndUpdate(args.id, { $set: payload }, { new: true }).exec();
    if (!updated) {
        throw new core_1.NotFoundError('Leave type not found', { cause: args.id, key: 'backend.leave.type-not-found' });
    }
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'leave',
        action: 'leave.type.update',
        targetType: 'leaveType',
        targetId: updated.code,
        summary: `Updated leave type "${updated.name}"`,
    });
    return updated;
};
exports.updateLeaveType = updateLeaveType;
async function ensureBalancesForEmployee(employeeId, leaveYear = 2026) {
    const types = await fetchLeaveTypes(false);
    const BalanceModel = (0, database_1.getModel)(constants_3.LEAVE_BALANCE_MODEL);
    for (const lt of types) {
        const ltId = String(lt._id);
        const existing = await BalanceModel.findOne({ employeeId, leaveTypeId: ltId, leaveYear }).lean().exec();
        if (!existing) {
            await BalanceModel.create({
                employeeId,
                leaveTypeId: ltId,
                leaveYear,
                customQuota: null,
                carriedIn: 0,
                accrued: lt.isUnlimited ? 0 : lt.daysPerYear,
                adjusted: 0,
                taken: 0,
                pending: 0,
                adjustments: [],
            });
        }
    }
}
async function computeWorkingDays(startDate, endDate, durationType) {
    if (endDate < startDate) {
        throw new core_1.BadRequestError('End date cannot be before start date', {
            cause: { startDate, endDate },
            key: 'backend.leave.invalid-dates',
        });
    }
    if (durationType !== 'FULL_DAY') {
        if (startDate !== endDate) {
            throw new core_1.BadRequestError('Half-day leave must be a single date', {
                cause: { startDate, endDate },
                key: 'backend.leave.half-day-single',
            });
        }
        return 0.5;
    }
    const [settings, holidays] = await Promise.all([
        (0, service_2.getSettings)(),
        (0, database_1.getModel)(constants_2.MODEL).find({ isPublished: true }).lean().exec(),
    ]);
    const weekendSet = new Set(settings.company.weekendDays || [0, 6]);
    const holidaySet = new Set(holidays.map((h) => h.holidayDate));
    let count = 0;
    const cur = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);
    while (cur <= end) {
        const dateStr = cur.toISOString().slice(0, 10);
        if (!weekendSet.has(cur.getUTCDay()) && !holidaySet.has(dateStr)) {
            count += 1;
        }
        cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return Math.max(count, 1);
}
const getMyLeaveData = async ({ args }) => {
    const leaveYear = args.year || 2026;
    const emp = await (0, database_1.getModel)(constants_1.MODEL).findOne({ userId: args.user.userId }).lean().exec();
    if (!emp) {
        throw new core_1.NotFoundError('Employee profile not found', {
            cause: args.user.userId,
            key: 'backend.leave.employee-not-found',
        });
    }
    await ensureBalancesForEmployee(String(emp._id), leaveYear);
    const [types, balances, requests] = await Promise.all([
        fetchLeaveTypes(false),
        (0, database_1.getModel)(constants_3.LEAVE_BALANCE_MODEL)
            .find({ employeeId: String(emp._id), leaveYear })
            .lean()
            .exec(),
        (0, database_1.getModel)(constants_3.LEAVE_REQUEST_MODEL)
            .find({ employeeId: String(emp._id) })
            .sort({ createdAt: -1 })
            .lean()
            .exec(),
    ]);
    const typeMap = new Map(types.map((t) => [String(t._id), t]));
    const enrichedBalances = balances.map((b) => {
        const lt = typeMap.get(b.leaveTypeId);
        const available = lt?.isUnlimited ? 999 : b.carriedIn + b.accrued + b.adjusted - b.taken - b.pending;
        return { ...b, leaveType: lt, available };
    });
    const enrichedRequests = requests.map((r) => ({
        ...r,
        leaveTypeName: typeMap.get(r.leaveTypeId)?.name || 'Leave',
    }));
    return {
        leaveYear,
        balances: enrichedBalances,
        requests: enrichedRequests,
    };
};
exports.getMyLeaveData = getMyLeaveData;
const applyLeave = async ({ args }) => {
    const emp = await (0, database_1.getModel)(constants_1.MODEL).findOne({ userId: args.user.userId }).lean().exec();
    if (!emp) {
        throw new core_1.NotFoundError('Employee profile not found', {
            cause: args.user.userId,
            key: 'backend.leave.employee-not-found',
        });
    }
    const lt = await (0, database_1.getModel)(constants_3.LEAVE_TYPE_MODEL).findById(args.leaveTypeId).lean().exec();
    if (!lt || lt.isArchived) {
        throw new core_1.NotFoundError('Leave type not found', {
            cause: args.leaveTypeId,
            key: 'backend.leave.type-not-found',
        });
    }
    if (args.durationType !== 'FULL_DAY' && !lt.allowHalfDays) {
        throw new core_1.BadRequestError(`Half-day requests are not allowed for ${lt.name}`, {
            cause: args.durationType,
            key: 'backend.leave.half-day-disallowed',
        });
    }
    const leaveYear = Number(args.startDate.slice(0, 4)) || 2026;
    await ensureBalancesForEmployee(String(emp._id), leaveYear);
    const totalDays = await computeWorkingDays(args.startDate, args.endDate, args.durationType);
    const BalanceModel = (0, database_1.getModel)(constants_3.LEAVE_BALANCE_MODEL);
    const bal = await BalanceModel.findOne({
        employeeId: String(emp._id),
        leaveTypeId: String(lt._id),
        leaveYear,
    }).exec();
    if (!bal) {
        throw new core_1.NotFoundError('Leave balance missing', { key: 'backend.leave.balance-missing' });
    }
    const available = bal.carriedIn + bal.accrued + bal.adjusted - bal.taken - bal.pending;
    if (!lt.isUnlimited && !lt.allowNegativeBalance && available < totalDays) {
        throw new core_1.BadRequestError(`Insufficient ${lt.name} balance (available: ${available}, requested: ${totalDays})`, {
            cause: { available, totalDays },
            key: 'backend.leave.insufficient-balance',
        });
    }
    bal.pending += totalDays;
    await bal.save();
    const created = await (0, database_1.getModel)(constants_3.LEAVE_REQUEST_MODEL).create({
        employeeId: String(emp._id),
        leaveTypeId: String(lt._id),
        leaveYear,
        startDate: args.startDate,
        endDate: args.endDate,
        durationType: args.durationType,
        totalDays,
        reason: args.reason,
        status: 'PENDING',
    });
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: `${emp.fullName} (${emp.employeeCode})`,
        area: 'leave',
        action: 'leave.apply',
        targetType: 'leaveRequest',
        targetId: String(created._id),
        summary: `Applied for ${totalDays} day(s) of ${lt.name} (${args.startDate} to ${args.endDate})`,
    });
    return created;
};
exports.applyLeave = applyLeave;
const decideLeaveRequest = async ({ args }) => {
    const ReqModel = (0, database_1.getModel)(constants_3.LEAVE_REQUEST_MODEL);
    const reqDoc = await ReqModel.findById(args.id).exec();
    if (!reqDoc) {
        throw new core_1.NotFoundError('Leave request not found', { cause: args.id, key: 'backend.leave.not-found' });
    }
    if (reqDoc.status !== 'PENDING') {
        throw new core_1.BadRequestError('Only pending leave requests can be approved or rejected', {
            cause: reqDoc.status,
            key: 'backend.leave.already-decided',
        });
    }
    const EmployeeModel = (0, database_1.getModel)(constants_1.MODEL);
    const targetEmp = await EmployeeModel.findById(reqDoc.employeeId).lean().exec();
    if (!targetEmp) {
        throw new core_1.NotFoundError('Employee not found', { key: 'backend.leave.employee-not-found' });
    }
    const isFullAdmin = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    if (!isFullAdmin) {
        const actorEmp = await EmployeeModel.findOne({ userId: args.user.userId }).lean().exec();
        if (!actorEmp || String(targetEmp.managerId) !== String(actorEmp._id)) {
            throw new core_1.ForbiddenError('Only HR/Owner or the reporting manager can approve this request', {
                cause: args.user.userId,
                key: 'backend.leave.forbidden',
            });
        }
    }
    const BalanceModel = (0, database_1.getModel)(constants_3.LEAVE_BALANCE_MODEL);
    const bal = await BalanceModel.findOne({
        employeeId: reqDoc.employeeId,
        leaveTypeId: reqDoc.leaveTypeId,
        leaveYear: reqDoc.leaveYear,
    }).exec();
    if (bal) {
        bal.pending = Math.max(0, bal.pending - reqDoc.totalDays);
        if (args.decision === 'APPROVED') {
            bal.taken += reqDoc.totalDays;
        }
        await bal.save();
    }
    reqDoc.status = args.decision;
    reqDoc.reviewedByUserId = args.user.userId;
    reqDoc.reviewedAt = new Date();
    await reqDoc.save();
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.employeeCode ? `${args.user.fullName} (${args.user.employeeCode})` : args.user.email,
        area: 'leave',
        action: `leave.${args.decision === 'APPROVED' ? 'approve' : 'reject'}`,
        targetType: 'leave',
        targetId: String(reqDoc._id),
        summary: `${args.decision} leave for ${targetEmp.employeeCode} (${reqDoc.totalDays} days)`,
    });
    return reqDoc;
};
exports.decideLeaveRequest = decideLeaveRequest;
const cancelLeaveRequest = async ({ args }) => {
    const ReqModel = (0, database_1.getModel)(constants_3.LEAVE_REQUEST_MODEL);
    const reqDoc = await ReqModel.findById(args.id).exec();
    if (!reqDoc) {
        throw new core_1.NotFoundError('Leave request not found', { cause: args.id, key: 'backend.leave.not-found' });
    }
    if (reqDoc.status !== 'PENDING' && reqDoc.status !== 'APPROVED') {
        throw new core_1.BadRequestError('Only pending or approved requests can be cancelled', {
            cause: reqDoc.status,
            key: 'backend.leave.cannot-cancel',
        });
    }
    const EmployeeModel = (0, database_1.getModel)(constants_1.MODEL);
    const targetEmp = await EmployeeModel.findById(reqDoc.employeeId).lean().exec();
    const isFullAdmin = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    if (!isFullAdmin) {
        if (!targetEmp || targetEmp.userId !== args.user.userId || reqDoc.status !== 'PENDING') {
            throw new core_1.ForbiddenError('Employees can only cancel their own pending leave requests', {
                cause: args.user.userId,
                key: 'backend.leave.cancel-forbidden',
            });
        }
    }
    const BalanceModel = (0, database_1.getModel)(constants_3.LEAVE_BALANCE_MODEL);
    const bal = await BalanceModel.findOne({
        employeeId: reqDoc.employeeId,
        leaveTypeId: reqDoc.leaveTypeId,
        leaveYear: reqDoc.leaveYear,
    }).exec();
    if (bal) {
        if (reqDoc.status === 'PENDING') {
            bal.pending = Math.max(0, bal.pending - reqDoc.totalDays);
        }
        else if (reqDoc.status === 'APPROVED') {
            bal.taken = Math.max(0, bal.taken - reqDoc.totalDays);
        }
        await bal.save();
    }
    reqDoc.status = 'CANCELLED';
    reqDoc.cancelledByUserId = args.user.userId;
    await reqDoc.save();
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'leave',
        action: 'leave.cancel',
        targetType: 'leave',
        targetId: String(reqDoc._id),
        summary: `Cancelled leave for ${targetEmp?.employeeCode || reqDoc.employeeId}`,
    });
    return reqDoc;
};
exports.cancelLeaveRequest = cancelLeaveRequest;
const listAdminLeaveRequests = async ({ args }) => {
    const [requests, types, employees] = await Promise.all([
        (0, database_1.getModel)(constants_3.LEAVE_REQUEST_MODEL).find().sort({ createdAt: -1 }).lean().exec(),
        fetchLeaveTypes(true),
        (0, database_1.getModel)(constants_1.MODEL)
            .find({}, { _id: 1, fullName: 1, employeeCode: 1, department: 1 })
            .lean()
            .exec(),
    ]);
    const typeMap = new Map(types.map((t) => [String(t._id), t]));
    const empMap = new Map(employees.map((e) => [String(e._id), e]));
    const rx = args.search?.trim() ? new RegExp(args.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null;
    return requests
        .filter((r) => !args.status || args.status === 'all' || r.status === args.status)
        .filter((r) => !args.leaveTypeId || args.leaveTypeId === 'all' || r.leaveTypeId === args.leaveTypeId)
        .map((r) => {
        const emp = empMap.get(r.employeeId);
        const lt = typeMap.get(r.leaveTypeId);
        return {
            ...r,
            employeeName: emp?.fullName || 'Unknown',
            employeeCode: emp?.employeeCode || '',
            department: emp?.department || '',
            leaveTypeName: lt?.name || 'Leave',
        };
    })
        .filter((r) => !rx || rx.test(r.employeeName) || rx.test(r.employeeCode) || rx.test(r.reason));
};
exports.listAdminLeaveRequests = listAdminLeaveRequests;
async function fetchBalancesForYear(leaveYear = 2026, leaveTypeId) {
    const employees = await (0, database_1.getModel)(constants_1.MODEL)
        .find({ status: 'ACTIVE' })
        .sort({ employeeCode: 1 })
        .lean()
        .exec();
    for (const emp of employees) {
        await ensureBalancesForEmployee(String(emp._id), leaveYear);
    }
    const [types, balances] = await Promise.all([
        fetchLeaveTypes(false),
        (0, database_1.getModel)(constants_3.LEAVE_BALANCE_MODEL)
            .find({
            leaveYear,
            ...(leaveTypeId && leaveTypeId !== 'all' ? { leaveTypeId } : {}),
        })
            .lean()
            .exec(),
    ]);
    const empMap = new Map(employees.map((e) => [String(e._id), e]));
    const typeMap = new Map(types.map((t) => [String(t._id), t]));
    return balances
        .filter((b) => empMap.has(b.employeeId) && typeMap.has(b.leaveTypeId))
        .map((b) => {
        const emp = empMap.get(b.employeeId);
        const lt = typeMap.get(b.leaveTypeId);
        return {
            ...b,
            employeeName: emp.fullName,
            employeeCode: emp.employeeCode,
            leaveTypeName: lt.name,
            leaveTypeCode: lt.code,
            isUnlimited: lt.isUnlimited,
            available: lt.isUnlimited ? 999 : b.carriedIn + b.accrued + b.adjusted - b.taken - b.pending,
        };
    });
}
const listAdminLeaveBalances = ({ args }) => fetchBalancesForYear(args.year || 2026, args.leaveTypeId);
exports.listAdminLeaveBalances = listAdminLeaveBalances;
const adjustLeaveBalance = async ({ args }) => {
    await ensureBalancesForEmployee(args.employeeId, args.leaveYear);
    const BalanceModel = (0, database_1.getModel)(constants_3.LEAVE_BALANCE_MODEL);
    const bal = await BalanceModel.findOne({
        employeeId: args.employeeId,
        leaveTypeId: args.leaveTypeId,
        leaveYear: args.leaveYear,
    }).exec();
    if (!bal) {
        throw new core_1.NotFoundError('Leave balance record not found', { key: 'backend.leave.balance-not-found' });
    }
    bal.adjusted += args.deltaDays;
    bal.adjustments = [
        ...bal.adjustments,
        {
            deltaDays: args.deltaDays,
            reason: args.reason,
            adjustedByUserId: args.user.userId,
            createdAt: new Date().toISOString(),
        },
    ];
    await bal.save();
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'leave',
        action: 'leave.adjust',
        targetType: 'leaveBalance',
        targetId: args.employeeId,
        summary: `Adjusted balance by ${args.deltaDays} days: ${args.reason}`,
    });
    return bal;
};
exports.adjustLeaveBalance = adjustLeaveBalance;
const exportLeaveBalancesXlsx = async ({ args }) => {
    const leaveYear = args.year || 2026;
    const items = await fetchBalancesForYear(leaveYear);
    const rows = items.map((b) => ({
        'Employee ID': b.employeeCode,
        Employee: b.employeeName,
        'Leave Type': b.leaveTypeName,
        Year: b.leaveYear,
        'Carried In': b.carriedIn,
        Accrued: b.accrued,
        Adjustments: b.adjusted,
        Taken: b.taken,
        Pending: b.pending,
        Available: b.isUnlimited ? 'Unlimited' : b.available,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Leave Balances');
    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
};
exports.exportLeaveBalancesXlsx = exportLeaveBalancesXlsx;
//# sourceMappingURL=crud.js.map