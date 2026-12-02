import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { binaryRes, Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { useEmployeeService } from '../service';
import { EmployeeListArgs, EmployeeServices } from '../types';

export const exportEmployeesHandler = async ({ services, args }: Props<EmployeeListArgs, EmployeeServices>) => {
    const buffer = await services.employeeSrv.exportWorkbook({ services, args } as Props<
        EmployeeListArgs,
        EmployeeServices
    >);
    return binaryRes({
        buffer,
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        filename: 'workdoo-employees.xlsx',
    });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useEmployeeService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAdminPortal] }),
        useQueryString((z) => ({
            search: z.string().optional(),
            department: z.string().optional(),
            status: z.string().optional(),
        })),
        exportEmployeesHandler,
    ),
    config: { method: 'GET' as const, path: '/employees/export' },
};
