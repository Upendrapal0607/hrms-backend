import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { useEmployeeService } from '../service';
import { EmployeeBaseArgs, EmployeeServices } from '../types';

export const updateMyProfileHandler = async (
    props: Props<EmployeeBaseArgs, EmployeeServices> & { request: { body: unknown } },
) => {
    const data = await props.services.employeeSrv.updateMyProfile(props);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useEmployeeService() }),
        useLogging(),
        useAuth(),
        updateMyProfileHandler,
    ),
    config: { method: 'PATCH' as const, path: '/me/profile' },
};
