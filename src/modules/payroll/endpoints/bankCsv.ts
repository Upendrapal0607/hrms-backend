import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { binaryRes, Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { usePayrollService } from '../service';
import { PayrollServices, RunIdArgs } from '../types';

export const runBankCsv = async ({ services, args }: Props<RunIdArgs, PayrollServices>) => {
    const { filename, buffer } = await services.payrollSrv.exportBankCsv({ services, args } as Props<
        RunIdArgs,
        PayrollServices
    >);
    return binaryRes({
        buffer,
        filename,
        contentType: 'text/csv; charset=utf-8',
    });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePayrollService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAdminPortal] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        runBankCsv,
    ),
    config: { method: 'GET' as const, path: '/payroll/runs/:id/bank-csv' },
};
