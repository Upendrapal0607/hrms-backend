import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFinanceOrOwner, isFullAdmin } from '../../user/auth';
import { usePayrollService } from '../service';
import { CreateRunArgs, PayrollServices } from '../types';

export const runCreate = async ({ services, args }: Props<CreateRunArgs, PayrollServices>) => {
    const data = await services.payrollSrv.createOrRefreshRun({ services, args } as Props<
        CreateRunArgs,
        PayrollServices
    >);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePayrollService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFinanceOrOwner, isFullAdmin] }),
        useJsonBody((z) => ({
            year: z.number().int().min(2020).max(2100),
            month: z.number().int().min(1).max(12),
        })),
        runCreate,
    ),
    config: { method: 'POST' as const, path: '/payroll/runs' },
};
