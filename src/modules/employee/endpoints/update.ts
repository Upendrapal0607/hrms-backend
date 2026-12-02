import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useEmployeeService } from '../service';
import { EmployeeIdArgs, EmployeeServices } from '../types';

export const updateEmployeeHandler = async (
    props: Props<EmployeeIdArgs, EmployeeServices> & { request: { body: unknown } },
) => {
    const data = await props.services.employeeSrv.updateByAdmin(props);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useEmployeeService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        updateEmployeeHandler,
    ),
    config: { method: 'PATCH' as const, path: '/employees/:id' },
};
