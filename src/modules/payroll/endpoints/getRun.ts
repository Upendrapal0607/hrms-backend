import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { usePayrollService } from '../service';
import { PayrollServices, RunIdArgs } from '../types';

export const runDetail = async ({ services, args }: Props<RunIdArgs, PayrollServices>) => {
    const data = await services.payrollSrv.getRunDetail({ services, args } as Props<RunIdArgs, PayrollServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePayrollService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAdminPortal] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        runDetail,
    ),
    config: { method: 'GET' as const, path: '/payroll/runs/:id' },
};
