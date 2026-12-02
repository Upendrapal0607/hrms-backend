import { z } from 'zod';
import { LoginRole } from '../../core/constants/roles';

export const MODEL = 'Employee';
export const COLLECTION = 'employees';

export const onboardSchema = z.object({
    employeeCode: z.string().trim().optional().nullable(),
    firstName: z.string().trim().min(1, 'First name is required'),
    lastName: z.string().trim().min(1, 'Last name is required'),
    workEmail: z.string().trim().email('Valid work email is required'),
    workPhone: z.string().trim().optional().nullable(),
    photoFileId: z.string().trim().optional().nullable(),
    department: z.string().trim().min(1, 'Department is required'),
    designation: z.string().trim().min(1, 'Designation is required'),
    managerId: z.string().trim().optional().nullable(),
    joiningDate: z.string().trim().min(1, 'Joining date is required'),
    bank: z
        .object({
            bankName: z.string().trim().optional().default(''),
            accountNumber: z.string().trim().optional().default(''),
            ifscCode: z.string().trim().optional().default(''),
        })
        .optional(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    loginRole: z
        .enum([LoginRole.EMPLOYEE, LoginRole.HR, LoginRole.FINANCE, LoginRole.OWNER])
        .default(LoginRole.EMPLOYEE),
    initialDocument: z
        .object({
            category: z.string().trim(),
            title: z.string().trim(),
            fileId: z.string().trim(),
            sizeBytes: z.number().optional().default(0),
        })
        .optional()
        .nullable(),
});

export const resetPasswordSchema = z.object({
    password: z.string().min(8, 'Password must be at least 8 characters').optional(),
});
