import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { useEmployeeService } from '../service';
import { EmployeeIdArgs, EmployeeServices } from '../types';

export const getEmployeeByIdHandler = async ({ services, args }: Props<EmployeeIdArgs, EmployeeServices>) => {
    const data = await services.employeeSrv.getEmployeeById({ services, args } as Props<
        EmployeeIdArgs,
        EmployeeServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useEmployeeService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAdminPortal] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        getEmployeeByIdHandler,
    ),
    config: { method: 'GET' as const, path: '/employees/:id' },
};
