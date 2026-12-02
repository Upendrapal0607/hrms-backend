import { randomBytes } from 'crypto';
import mongoose, { FilterQuery } from 'mongoose';
import * as XLSX from 'xlsx';
import { LoginRole } from '../../../core/constants/roles';
import { getModel } from '../../../core/database';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError, Props } from '../../../lib/core';
import { hashPassword } from '../../../utils/password';
import { recordAudit } from '../../audit/service';
import { MODEL as USER_MODEL } from '../../user/constants';
import { UserDocument } from '../../user/types';
import { MODEL } from '../constants';
import {
    EmployeeBaseArgs,
    EmployeeDocument,
    EmployeeIdArgs,
    EmployeeListArgs,
    EmployeeServices,
    OnboardEmployeeArgs,
    ResetPasswordArgs,
} from '../types';

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function generateNextEmployeeCode(): Promise<string> {
    const EmployeeModel = getModel<EmployeeDocument>(MODEL);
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

export async function syncManagerFlags(): Promise<void> {
    const EmployeeModel = getModel<EmployeeDocument>(MODEL);
    const UserModel = getModel<UserDocument>(USER_MODEL);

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

export interface EmployeeListQuery {
    page?: number;
    limit?: number;
    search?: string;
    department?: string;
    status?: string;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
}

export async function listEmployeesQuery(query: EmployeeListQuery = {}) {
    const EmployeeModel = getModel<EmployeeDocument>(MODEL);
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(Math.max(1, query.limit ?? 20), 100);

    const filter: FilterQuery<EmployeeDocument> = {};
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

    const allowedSorts: Record<string, string> = {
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

export async function findEmployeeByIdOrCode(idOrCode: string): Promise<EmployeeDocument> {
    const EmployeeModel = getModel<EmployeeDocument>(MODEL);
    let doc: EmployeeDocument | null = null;
    if (mongoose.isValidObjectId(idOrCode)) {
        doc = await EmployeeModel.findById(idOrCode).exec();
    }
    if (!doc) {
        doc = await EmployeeModel.findOne({
            employeeCode: new RegExp(`^${escapeRegex(idOrCode)}$`, 'i'),
        }).exec();
    }
    if (!doc) {
        throw new NotFoundError('Employee not found', { cause: idOrCode, key: 'backend.employee.not-found' });
    }
    return doc;
}

export async function onboardEmployee(
    input: {
        employeeCode?: string | null;
        firstName: string;
        lastName: string;
        workEmail: string;
        workPhone?: string | null;
        photoFileId?: string | null;
        department: string;
        designation: string;
        managerId?: string | null;
        joiningDate: string;
        bank?: { bankName?: string; accountNumber?: string; ifscCode?: string };
        password: string;
        loginRole: LoginRole;
        initialDocument?: {
            category: string;
            title: string;
            fileId: string;
            sizeBytes?: number;
        } | null;
    },
    actor: { userId: string; label: string },
): Promise<EmployeeDocument> {
    const UserModel = getModel<UserDocument>(USER_MODEL);
    const EmployeeModel = getModel<EmployeeDocument>(MODEL);

    const email = input.workEmail.trim().toLowerCase();
    const existingUser = await UserModel.findOne({ email }).lean().exec();
    if (existingUser) {
        throw new ConflictError(`An account with email "${email}" already exists`, {
            cause: email,
            key: 'backend.employee.email-conflict',
        });
    }

    const code = input.employeeCode?.trim()
        ? input.employeeCode.trim().toUpperCase()
        : await generateNextEmployeeCode();

    const existingCode = await EmployeeModel.findOne({ employeeCode: code }).lean().exec();
    if (existingCode) {
        throw new ConflictError(`Employee ID "${code}" already exists`, {
            cause: code,
            key: 'backend.employee.code-conflict',
        });
    }

    const fullName = `${input.firstName.trim()} ${input.lastName.trim()}`.trim();
    const passwordHash = await hashPassword(input.password);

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
    await recordAudit({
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

export const listEmployees = ({ args }: Props<EmployeeListArgs, EmployeeServices>) => listEmployeesQuery(args);

export const getEmployeeById = ({ args }: Props<EmployeeIdArgs, EmployeeServices>) => findEmployeeByIdOrCode(args.id);

export const onboard = ({ args }: Props<OnboardEmployeeArgs, EmployeeServices>) =>
    onboardEmployee(args, { userId: args.user.userId, label: args.user.email });

export const updateByAdmin = async ({
    args,
    request,
}: Props<EmployeeIdArgs, EmployeeServices> & { request: { body: unknown } }): Promise<EmployeeDocument> => {
    const payload = { ...((request.body as Record<string, unknown>) || {}) };
    const emp = await findEmployeeByIdOrCode(args.id);
    const UserModel = getModel<UserDocument>(USER_MODEL);

    delete payload.employeeCode;
    delete payload._id;
    delete payload.userId;

    const firstName = typeof payload.firstName === 'string' ? payload.firstName.trim() : emp.firstName;
    const lastName = typeof payload.lastName === 'string' ? payload.lastName.trim() : emp.lastName;
    const fullName = `${firstName} ${lastName}`.trim();

    Object.assign(emp, payload, { firstName, lastName, fullName });
    await emp.save();

    await UserModel.updateOne(
        { _id: emp.userId },
        {
            $set: {
                email: emp.workEmail,
                fullName: emp.fullName,
                department: emp.department,
                designation: emp.designation,
                loginRole: emp.loginRole,
                isActive: emp.status === 'ACTIVE',
            },
        },
    ).exec();

    await syncManagerFlags();
    await recordAudit({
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

export const resetPassword = async ({
    args,
}: Props<ResetPasswordArgs, EmployeeServices>): Promise<{ employeeCode: string; temporaryPassword: string }> => {
    const emp = await findEmployeeByIdOrCode(args.id);
    const UserModel = getModel<UserDocument>(USER_MODEL);

    const temporaryPassword =
        args.password && args.password.length >= 8 ? args.password : randomBytes(8).toString('base64url').slice(0, 12);

    const passwordHash = await hashPassword(temporaryPassword);
    await UserModel.updateOne({ _id: emp.userId }, { $set: { passwordHash, refreshTokenHash: null } }).exec();

    await recordAudit({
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

export const deleteEmployee = async ({
    args,
}: Props<EmployeeIdArgs, EmployeeServices>): Promise<{ deleted: true; employeeCode: string }> => {
    const emp = await findEmployeeByIdOrCode(args.id);
    if (emp.userId === args.user.userId) {
        throw new BadRequestError('You cannot delete your own active account', {
            cause: args.id,
            key: 'backend.employee.delete-self',
        });
    }

    const EmployeeModel = getModel<EmployeeDocument>(MODEL);
    const UserModel = getModel<UserDocument>(USER_MODEL);

    await EmployeeModel.updateMany({ managerId: String(emp._id) }, { $set: { managerId: null } }).exec();
    await EmployeeModel.deleteOne({ _id: emp._id }).exec();
    await UserModel.deleteOne({ _id: emp.userId }).exec();

    await syncManagerFlags();
    await recordAudit({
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

export const getMyProfile = async ({ args }: Props<EmployeeBaseArgs, EmployeeServices>): Promise<EmployeeDocument> => {
    const emp = await getModel<EmployeeDocument>(MODEL).findOne({ userId: args.user.userId }).exec();
    if (!emp) {
        throw new NotFoundError('No employee profile is linked to this account', {
            cause: args.user.userId,
            key: 'backend.employee.profile-missing',
        });
    }
    return emp;
};

export const updateMyProfile = async ({
    args,
    request,
}: Props<EmployeeBaseArgs, EmployeeServices> & { request: { body: unknown } }): Promise<EmployeeDocument> => {
    const emp = await getMyProfile({ args } as Props<EmployeeBaseArgs, EmployeeServices>);
    if (!emp.canEditProfile) {
        throw new ForbiddenError('Profile editing is currently disabled by HR', {
            cause: args.user.userId,
            key: 'backend.employee.profile-locked',
        });
    }

    const payload = (request.body as Record<string, unknown>) || {};
    const allowedKeys = ['workPhone', 'photoFileId', 'personal', 'bank', 'experiences', 'education', 'identityDocs'];
    for (const key of allowedKeys) {
        if (payload[key] !== undefined) {
            (emp as unknown as Record<string, unknown>)[key] = payload[key];
        }
    }
    await emp.save();
    return emp;
};

export const exportWorkbook = async ({ args }: Props<EmployeeListArgs, EmployeeServices>): Promise<Buffer> => {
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
    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
};

export const importWorkbook = async ({
    args,
    request,
}: Props<EmployeeBaseArgs, EmployeeServices> & {
    request: { file?: unknown };
}): Promise<{ created: number; errors: Array<{ row: number; message: string }> }> => {
    const file = request.file as { buffer: Buffer } | undefined;
    if (!file) {
        throw new BadRequestError('Upload an XLSX or CSV file in the "file" field', {
            cause: 'missing-file',
            key: 'backend.employee.import.missing-file',
        });
    }

    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const firstSheet = wb.SheetNames[0];
    if (!firstSheet) {
        throw new BadRequestError('Uploaded spreadsheet contains no sheets', {
            cause: 'empty-workbook',
            key: 'backend.employee.import.empty',
        });
    }
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[firstSheet]);
    if (rows.length > 500) {
        throw new BadRequestError('Bulk import supports up to 500 rows per file', {
            cause: rows.length,
            key: 'backend.employee.import.limit',
        });
    }

    let created = 0;
    const errors: Array<{ row: number; message: string }> = [];

    for (let i = 0; i < rows.length; i += 1) {
        const r = rows[i];
        try {
            const firstName = String(r['First Name'] || r.firstName || '').trim();
            const lastName = String(r['Last Name'] || r.lastName || '').trim();
            const workEmail = String(r['Work Email'] || r.workEmail || '').trim();
            const department = String(r.Department || r.department || 'Engineering').trim();
            const designation = String(r.Designation || r.designation || 'Software Engineer').trim();
            const joiningDate = String(
                r['Joining Date'] || r.joiningDate || new Date().toISOString().slice(0, 10),
            ).trim();
            const employeeCode = String(r['Employee ID'] || r.employeeCode || '').trim() || undefined;

            if (!firstName || !lastName || !workEmail) {
                throw new Error('First Name, Last Name, and Work Email are required');
            }

            await onboardEmployee(
                {
                    employeeCode,
                    firstName,
                    lastName,
                    workEmail,
                    department,
                    designation,
                    joiningDate,
                    password: randomBytes(8).toString('base64url').slice(0, 12),
                    loginRole: LoginRole.EMPLOYEE,
                },
                { userId: args.user.userId, label: args.user.email },
            );
            created += 1;
        } catch (err) {
            errors.push({
                row: i + 2,
                message: err instanceof Error ? err.message : 'Invalid row',
            });
        }
    }

    return { created, errors };
};
