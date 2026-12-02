import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFinanceOrOwner, isFullAdmin } from '../../user/auth';
import { usePayrollService } from '../service';
import { OneOffAdjustmentArgs, PayrollServices } from '../types';

export const runOneOff = async ({ services, args }: Props<OneOffAdjustmentArgs, PayrollServices>) => {
    const data = await services.payrollSrv.addOneOffAdjustment({ services, args } as Props<
        OneOffAdjustmentArgs,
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
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            employeeId: z.string().min(1),
            title: z.string().min(2).max(120),
            kind: z.enum(['BONUS', 'DEDUCTION']),
            amount: z.number().positive(),
        })),
        runOneOff,
    ),
    config: { method: 'POST' as const, path: '/payroll/runs/:id/one-off' },
};
