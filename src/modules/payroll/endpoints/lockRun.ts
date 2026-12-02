import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFinanceOrOwner, isFullAdmin } from '../../user/auth';
import { usePayrollService } from '../service';
import { PayrollServices, RunIdArgs } from '../types';

export const runLock = async ({ services, args }: Props<RunIdArgs, PayrollServices>) => {
    const data = await services.payrollSrv.lockRun({ services, args } as Props<RunIdArgs, PayrollServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePayrollService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFinanceOrOwner, isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        runLock,
    ),
    config: { method: 'POST' as const, path: '/payroll/runs/:id/lock' },
};
