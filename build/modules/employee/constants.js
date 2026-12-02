"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordSchema = exports.onboardSchema = exports.COLLECTION = exports.MODEL = void 0;
const zod_1 = require("zod");
const roles_1 = require("../../core/constants/roles");
exports.MODEL = 'Employee';
exports.COLLECTION = 'employees';
exports.onboardSchema = zod_1.z.object({
    employeeCode: zod_1.z.string().trim().optional().nullable(),
    firstName: zod_1.z.string().trim().min(1, 'First name is required'),
    lastName: zod_1.z.string().trim().min(1, 'Last name is required'),
    workEmail: zod_1.z.string().trim().email('Valid work email is required'),
    workPhone: zod_1.z.string().trim().optional().nullable(),
    photoFileId: zod_1.z.string().trim().optional().nullable(),
    department: zod_1.z.string().trim().min(1, 'Department is required'),
    designation: zod_1.z.string().trim().min(1, 'Designation is required'),
    managerId: zod_1.z.string().trim().optional().nullable(),
    joiningDate: zod_1.z.string().trim().min(1, 'Joining date is required'),
    bank: zod_1.z
        .object({
        bankName: zod_1.z.string().trim().optional().default(''),
        accountNumber: zod_1.z.string().trim().optional().default(''),
        ifscCode: zod_1.z.string().trim().optional().default(''),
    })
        .optional(),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
    loginRole: zod_1.z
        .enum([roles_1.LoginRole.EMPLOYEE, roles_1.LoginRole.HR, roles_1.LoginRole.FINANCE, roles_1.LoginRole.OWNER])
        .default(roles_1.LoginRole.EMPLOYEE),
    initialDocument: zod_1.z
        .object({
        category: zod_1.z.string().trim(),
        title: zod_1.z.string().trim(),
        fileId: zod_1.z.string().trim(),
        sizeBytes: zod_1.z.number().optional().default(0),
    })
        .optional()
        .nullable(),
});
exports.resetPasswordSchema = zod_1.z.object({
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters').optional(),
});
//# sourceMappingURL=constants.js.map