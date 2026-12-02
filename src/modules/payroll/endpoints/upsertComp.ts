import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFinanceOrOwner, isFullAdmin } from '../../user/auth';
import { usePayrollService } from '../service';
import { PayrollServices, UpsertCompArgs } from '../types';

export const compUpsert = async ({ services, args }: Props<UpsertCompArgs, PayrollServices>) => {
    const data = await services.payrollSrv.upsertCompensation({ services, args } as Props<
        UpsertCompArgs,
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
        useRoleAuth({ roles: [isFinanceOrOwner, isFullAdmin] }),
        useJsonBody((z) => ({
            employeeId: z.string().min(1),
            annualCtc: z.number().min(0),
            taxRegimeId: z.string().optional(),
            effectiveFrom: z.string().optional(),
        })),
        compUpsert,
    ),
    config: { method: 'POST' as const, path: '/payroll/compensation' },
};
