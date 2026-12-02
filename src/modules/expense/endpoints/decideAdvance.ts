import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFinanceOrOwner } from '../../user/auth';
import { useExpenseService } from '../service';
import { DecideAdvanceArgs, ExpenseServices } from '../types';

export const salaryAdvanceDecide = async ({ services, args }: Props<DecideAdvanceArgs, ExpenseServices>) => {
    const data = await services.expenseSrv.decideSalaryAdvance({ services, args } as Props<
        DecideAdvanceArgs,
        ExpenseServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useExpenseService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFinanceOrOwner] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            decision: z.enum(['APPROVED', 'DISBURSED', 'SETTLED', 'REJECTED']),
            reviewNote: z.string().max(500).optional(),
        })),
        salaryAdvanceDecide,
    ),
    config: { method: 'POST' as const, path: '/expenses/advances/:id/decision' },
};
