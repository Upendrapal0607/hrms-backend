import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { useEmployeeService } from '../service';
import { EmployeeListArgs, EmployeeServices } from '../types';

export const listEmployeesHandler = async ({ services, args }: Props<EmployeeListArgs, EmployeeServices>) => {
    const result = await services.employeeSrv.listEmployees({ services, args } as Props<
        EmployeeListArgs,
        EmployeeServices
    >);
    return { data: result.items, meta: result.meta };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useEmployeeService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAdminPortal] }),
        useQueryString((z) => ({
            page: z.coerce.number().int().min(1).default(1),
            limit: z.coerce.number().int().min(1).max(100).default(20),
            search: z.string().optional(),
            department: z.string().optional(),
            status: z.string().optional(),
            sortBy: z.string().optional(),
            sortDir: z.enum(['asc', 'desc']).default('asc'),
        })),
        listEmployeesHandler,
    ),
    config: { method: 'GET' as const, path: '/employees' },
};
