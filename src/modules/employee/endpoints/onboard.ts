import { compose } from 'radash';
import { LoginRole } from '../../../core/constants/roles';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useEmployeeService } from '../service';
import { EmployeeServices, OnboardEmployeeArgs } from '../types';

export const onboardHandler = async ({ services, args }: Props<OnboardEmployeeArgs, EmployeeServices>) => {
    const data = await services.employeeSrv.onboard({ services, args } as Props<OnboardEmployeeArgs, EmployeeServices>);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useEmployeeService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        useJsonBody((z) => ({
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
        })),
        onboardHandler,
    ),
    config: { method: 'POST' as const, path: '/employees/onboard' },
};
