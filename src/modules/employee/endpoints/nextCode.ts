import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useEmployeeService } from '../service';
import { EmployeeBaseArgs, EmployeeServices } from '../types';

export const nextCodeHandler = async ({ services }: Props<EmployeeBaseArgs, EmployeeServices>) => {
    const nextCode = await services.employeeSrv.generateNextCode();
    return { data: { nextCode } };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useEmployeeService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        nextCodeHandler,
    ),
    config: { method: 'GET' as const, path: '/employees/next-code' },
};
