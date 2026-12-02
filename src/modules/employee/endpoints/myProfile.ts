import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { useEmployeeService } from '../service';
import { EmployeeBaseArgs, EmployeeServices } from '../types';

export const getMyProfileHandler = async ({ services, args }: Props<EmployeeBaseArgs, EmployeeServices>) => {
    const data = await services.employeeSrv.getMyProfile({ services, args } as Props<
        EmployeeBaseArgs,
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
        getMyProfileHandler,
    ),
    config: { method: 'GET' as const, path: '/me/profile' },
};
