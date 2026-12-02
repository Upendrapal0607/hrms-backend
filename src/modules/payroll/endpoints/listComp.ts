import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { usePayrollService } from '../service';
import { PayrollBaseArgs, PayrollServices } from '../types';

export const compList = async ({ services, args }: Props<PayrollBaseArgs, PayrollServices>) => {
    const data = await services.payrollSrv.listCompensations({ services, args } as Props<
        PayrollBaseArgs,
        PayrollServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePayrollService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAdminPortal] }),
        compList,
    ),
    config: { method: 'GET' as const, path: '/payroll/compensation' },
};
