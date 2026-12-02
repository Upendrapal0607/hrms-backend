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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.importWorkbook = exports.exportWorkbook = exports.updateMyProfile = exports.getMyProfile = exports.deleteEmployee = exports.resetPassword = exports.updateByAdmin = exports.onboard = exports.getEmployeeById = exports.listEmployees = void 0;
exports.generateNextEmployeeCode = generateNextEmployeeCode;
exports.syncManagerFlags = syncManagerFlags;
exports.listEmployeesQuery = listEmployeesQuery;
exports.findEmployeeByIdOrCode = findEmployeeByIdOrCode;
exports.onboardEmployee = onboardEmployee;
const crypto_1 = require("crypto");
const mongoose_1 = __importDefault(require("mongoose"));
const XLSX = __importStar(require("xlsx"));
const roles_1 = require("../../../core/constants/roles");
const database_1 = require("../../../core/database");
const core_1 = require("../../../lib/core");
const password_1 = require("../../../utils/password");
const service_1 = require("../../audit/service");
const constants_1 = require("../../user/constants");
const constants_2 = require("../constants");
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
async function generateNextEmployeeCode() {
    const EmployeeModel = (0, database_1.getModel)(constants_2.MODEL);
    const docs = await EmployeeModel.find({}, { employeeCode: 1 }).lean().exec();
    let maxNum = 0;
    for (const d of docs) {
        const match = /^EMP(\d+)$/i.exec(d.employeeCode);
        if (match) {
            maxNum = Math.max(maxNum, Number(match[1]));
        }
    }
    return `EMP${String(maxNum + 1).padStart(3, '0')}`;
}
async function syncManagerFlags() {
    const EmployeeModel = (0, database_1.getModel)(constants_2.MODEL);
    const UserModel = (0, database_1.getModel)(constants_1.MODEL);
    const activeManagers = await EmployeeModel.distinct('managerId', {
        status: 'ACTIVE',
        managerId: { $ne: null },
    }).exec();
    const managerEmpIds = activeManagers.filter(Boolean).map(String);
    const managerEmployees = await EmployeeModel.find({ _id: { $in: managerEmpIds } }, { userId: 1 })
        .lean()
        .exec();
    const managerUserIds = managerEmployees.map((e) => e.userId);
    await UserModel.updateMany({ hasEmployeeProfile: true }, { $set: { isManager: false } }).exec();
    if (managerUserIds.length > 0) {
        await UserModel.updateMany({ _id: { $in: managerUserIds } }, { $set: { isManager: true } }).exec();
    }
}
async function listEmployeesQuery(query = {}) {
    const EmployeeModel = (0, database_1.getModel)(constants_2.MODEL);
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(Math.max(1, query.limit ?? 20), 100);
    const filter = {};
    if (query.department && query.department !== 'all') {
        filter.department = query.department;
    }
    if (query.status && query.status !== 'all') {
        filter.status = query.status.toUpperCase();
    }
    if (query.search && query.search.trim()) {
        const rx = new RegExp(escapeRegex(query.search.trim()), 'i');
        filter.$or = [
            { fullName: rx },
            { employeeCode: rx },
            { workEmail: rx },
            { department: rx },
            { designation: rx },
        ];
    }
    const allowedSorts = {
        fullName: 'fullName',
        employeeCode: 'employeeCode',
        department: 'department',
        designation: 'designation',
        status: 'status',
        joiningDate: 'joiningDate',
    };
    const sortField = allowedSorts[query.sortBy || ''] || 'employeeCode';
    const sortOrder = query.sortDir === 'desc' ? -1 : 1;
    const [items, total, allManagers] = await Promise.all([
        EmployeeModel.find(filter)
            .sort({ [sortField]: sortOrder })
            .skip((page - 1) * limit)
            .limit(limit)
            .lean()
            .exec(),
        EmployeeModel.countDocuments(filter).exec(),
        EmployeeModel.find({}, { _id: 1, fullName: 1, employeeCode: 1, designation: 1 }).lean().exec(),
    ]);
    const managerMap = new Map(allManagers.map((m) => [String(m._id), m]));
    const enriched = items.map((emp) => {
        const mgr = emp.managerId ? managerMap.get(String(emp.managerId)) : null;
        return {
            ...emp,
            managerName: mgr ? mgr.fullName : null,
        };
    });
    return {
        items: enriched,
        meta: { page, limit, total },
    };
}
async function findEmployeeByIdOrCode(idOrCode) {
    const EmployeeModel = (0, database_1.getModel)(constants_2.MODEL);
    let doc = null;
    if (mongoose_1.default.isValidObjectId(idOrCode)) {
        doc = await EmployeeModel.findById(idOrCode).exec();
    }
    if (!doc) {
        doc = await EmployeeModel.findOne({
            employeeCode: new RegExp(`^${escapeRegex(idOrCode)}$`, 'i'),
        }).exec();
    }
    if (!doc) {
        throw new core_1.NotFoundError('Employee not found', { cause: idOrCode, key: 'backend.employee.not-found' });
    }
    return doc;
}
async function onboardEmployee(input, actor) {
    const UserModel = (0, database_1.getModel)(constants_1.MODEL);
    const EmployeeModel = (0, database_1.getModel)(constants_2.MODEL);
    const email = input.workEmail.trim().toLowerCase();
    const existingUser = await UserModel.findOne({ email }).lean().exec();
    if (existingUser) {
        throw new core_1.ConflictError(`An account with email "${email}" already exists`, {
            cause: email,
            key: 'backend.employee.email-conflict',
        });
    }
    const code = input.employeeCode?.trim()
        ? input.employeeCode.trim().toUpperCase()
        : await generateNextEmployeeCode();
    const existingCode = await EmployeeModel.findOne({ employeeCode: code }).lean().exec();
    if (existingCode) {
        throw new core_1.ConflictError(`Employee ID "${code}" already exists`, {
            cause: code,
            key: 'backend.employee.code-conflict',
        });
    }
    const fullName = `${input.firstName.trim()} ${input.lastName.trim()}`.trim();
    const passwordHash = await (0, password_1.hashPassword)(input.password);
    const user = await UserModel.create({
        email,
        employeeCode: code,
        fullName,
        department: input.department,
        designation: input.designation,
        passwordHash,
        loginRole: input.loginRole,
        isActive: true,
        isManager: false,
        isHiringManager: false,
        hasEmployeeProfile: true,
    });
    const documents = input.initialDocument
        ? [
            {
                category: input.initialDocument.category,
                title: input.initialDocument.title,
                fileId: input.initialDocument.fileId,
                sizeBytes: input.initialDocument.sizeBytes ?? 0,
                uploadedAt: new Date().toISOString(),
            },
        ]
        : [];
    const emp = await EmployeeModel.create({
        userId: String(user._id),
        employeeCode: code,
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        fullName,
        workEmail: email,
        workPhone: input.workPhone ?? null,
        photoFileId: input.photoFileId ?? null,
        department: input.department,
        designation: input.designation,
        managerId: input.managerId || null,
        joiningDate: input.joiningDate,
        status: 'ACTIVE',
        loginRole: input.loginRole,
        canEditProfile: true,
        profileSetupDone: true,
        bank: {
            bankName: input.bank?.bankName || '',
            accountNumber: input.bank?.accountNumber || '',
            ifscCode: input.bank?.ifscCode || '',
            medicalInsuranceSelfFileId: null,
            medicalInsuranceDependantFileId: null,
            cancelledChequeFileId: null,
        },
        documents,
    });
    await syncManagerFlags();
    await (0, service_1.recordAudit)({
        actorUserId: actor.userId,
        actorLabel: actor.label,
        area: 'employee',
        action: 'employee.onboard',
        targetType: 'employee',
        targetId: code,
        summary: `Onboarded ${fullName} (${code}) into ${input.department}`,
    });
    return emp;
}
const listEmployees = ({ args }) => listEmployeesQuery(args);
exports.listEmployees = listEmployees;
const getEmployeeById = ({ args }) => findEmployeeByIdOrCode(args.id);
exports.getEmployeeById = getEmployeeById;
const onboard = ({ args }) => onboardEmployee(args, { userId: args.user.userId, label: args.user.email });
exports.onboard = onboard;
const updateByAdmin = async ({ args, request, }) => {
    const payload = { ...(request.body || {}) };
    const emp = await findEmployeeByIdOrCode(args.id);
    const UserModel = (0, database_1.getModel)(constants_1.MODEL);
    delete payload.employeeCode;
    delete payload._id;
    delete payload.userId;
    const firstName = typeof payload.firstName === 'string' ? payload.firstName.trim() : emp.firstName;
    const lastName = typeof payload.lastName === 'string' ? payload.lastName.trim() : emp.lastName;
    const fullName = `${firstName} ${lastName}`.trim();
    Object.assign(emp, payload, { firstName, lastName, fullName });
    await emp.save();
    await UserModel.updateOne({ _id: emp.userId }, {
        $set: {
            email: emp.workEmail,
            fullName: emp.fullName,
            department: emp.department,
            designation: emp.designation,
            loginRole: emp.loginRole,
            isActive: emp.status === 'ACTIVE',
        },
    }).exec();
    await syncManagerFlags();
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'employee',
        action: 'employee.update',
        targetType: 'employee',
        targetId: emp.employeeCode,
        summary: `Updated employee record for ${emp.fullName} (${emp.employeeCode})`,
    });
    return emp;
};
exports.updateByAdmin = updateByAdmin;
const resetPassword = async ({ args, }) => {
    const emp = await findEmployeeByIdOrCode(args.id);
    const UserModel = (0, database_1.getModel)(constants_1.MODEL);
    const temporaryPassword = args.password && args.password.length >= 8 ? args.password : (0, crypto_1.randomBytes)(8).toString('base64url').slice(0, 12);
    const passwordHash = await (0, password_1.hashPassword)(temporaryPassword);
    await UserModel.updateOne({ _id: emp.userId }, { $set: { passwordHash, refreshTokenHash: null } }).exec();
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'employee',
        action: 'employee.password.reset',
        targetType: 'employee',
        targetId: emp.employeeCode,
        summary: `Reset login password for ${emp.employeeCode}`,
    });
    return { employeeCode: emp.employeeCode, temporaryPassword };
};
exports.resetPassword = resetPassword;
const deleteEmployee = async ({ args, }) => {
    const emp = await findEmployeeByIdOrCode(args.id);
    if (emp.userId === args.user.userId) {
        throw new core_1.BadRequestError('You cannot delete your own active account', {
            cause: args.id,
            key: 'backend.employee.delete-self',
        });
    }
    const EmployeeModel = (0, database_1.getModel)(constants_2.MODEL);
    const UserModel = (0, database_1.getModel)(constants_1.MODEL);
    await EmployeeModel.updateMany({ managerId: String(emp._id) }, { $set: { managerId: null } }).exec();
    await EmployeeModel.deleteOne({ _id: emp._id }).exec();
    await UserModel.deleteOne({ _id: emp.userId }).exec();
    await syncManagerFlags();
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'employee',
        action: 'employee.delete',
        targetType: 'employee',
        targetId: emp.employeeCode,
        summary: `Deleted employee ${emp.fullName} (${emp.employeeCode})`,
    });
    return { deleted: true, employeeCode: emp.employeeCode };
};
exports.deleteEmployee = deleteEmployee;
const getMyProfile = async ({ args }) => {
    const emp = await (0, database_1.getModel)(constants_2.MODEL).findOne({ userId: args.user.userId }).exec();
    if (!emp) {
        throw new core_1.NotFoundError('No employee profile is linked to this account', {
            cause: args.user.userId,
            key: 'backend.employee.profile-missing',
        });
    }
    return emp;
};
exports.getMyProfile = getMyProfile;
const updateMyProfile = async ({ args, request, }) => {
    const emp = await (0, exports.getMyProfile)({ args });
    if (!emp.canEditProfile) {
        throw new core_1.ForbiddenError('Profile editing is currently disabled by HR', {
            cause: args.user.userId,
            key: 'backend.employee.profile-locked',
        });
    }
    const payload = request.body || {};
    const allowedKeys = ['workPhone', 'photoFileId', 'personal', 'bank', 'experiences', 'education', 'identityDocs'];
    for (const key of allowedKeys) {
        if (payload[key] !== undefined) {
            emp[key] = payload[key];
        }
    }
    await emp.save();
    return emp;
};
exports.updateMyProfile = updateMyProfile;
const exportWorkbook = async ({ args }) => {
    const { items } = await listEmployeesQuery({ ...args, page: 1, limit: 1000 });
    const rows = items.map((e) => ({
        'Employee ID': e.employeeCode,
        'First Name': e.firstName,
        'Last Name': e.lastName,
        'Work Email': e.workEmail,
        'Work Phone': e.workPhone || '',
        Department: e.department,
        Designation: e.designation,
        Manager: e.managerName || '',
        'Joining Date': e.joiningDate,
        Status: e.status,
        'Login Role': e.loginRole,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Employees');
    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
};
exports.exportWorkbook = exportWorkbook;
const importWorkbook = async ({ args, request, }) => {
    const file = request.file;
    if (!file) {
        throw new core_1.BadRequestError('Upload an XLSX or CSV file in the "file" field', {
            cause: 'missing-file',
            key: 'backend.employee.import.missing-file',
        });
    }
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const firstSheet = wb.SheetNames[0];
    if (!firstSheet) {
        throw new core_1.BadRequestError('Uploaded spreadsheet contains no sheets', {
            cause: 'empty-workbook',
            key: 'backend.employee.import.empty',
        });
    }
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[firstSheet]);
    if (rows.length > 500) {
        throw new core_1.BadRequestError('Bulk import supports up to 500 rows per file', {
            cause: rows.length,
            key: 'backend.employee.import.limit',
        });
    }
    let created = 0;
    const errors = [];
    for (let i = 0; i < rows.length; i += 1) {
        const r = rows[i];
        try {
            const firstName = String(r['First Name'] || r.firstName || '').trim();
            const lastName = String(r['Last Name'] || r.lastName || '').trim();
            const workEmail = String(r['Work Email'] || r.workEmail || '').trim();
            const department = String(r.Department || r.department || 'Engineering').trim();
            const designation = String(r.Designation || r.designation || 'Software Engineer').trim();
            const joiningDate = String(r['Joining Date'] || r.joiningDate || new Date().toISOString().slice(0, 10)).trim();
            const employeeCode = String(r['Employee ID'] || r.employeeCode || '').trim() || undefined;
            if (!firstName || !lastName || !workEmail) {
                throw new Error('First Name, Last Name, and Work Email are required');
            }
            await onboardEmployee({
                employeeCode,
                firstName,
                lastName,
                workEmail,
                department,
                designation,
                joiningDate,
                password: (0, crypto_1.randomBytes)(8).toString('base64url').slice(0, 12),
                loginRole: roles_1.LoginRole.EMPLOYEE,
            }, { userId: args.user.userId, label: args.user.email });
            created += 1;
        }
        catch (err) {
            errors.push({
                row: i + 2,
                message: err instanceof Error ? err.message : 'Invalid row',
            });
        }
    }
    return { created, errors };
};
exports.importWorkbook = importWorkbook;
//# sourceMappingURL=crud.js.map