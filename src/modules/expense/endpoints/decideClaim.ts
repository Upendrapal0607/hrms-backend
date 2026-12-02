import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useExpenseService } from '../service';
import { DecideClaimArgs, ExpenseServices } from '../types';

export const expenseClaimDecide = async ({ services, args }: Props<DecideClaimArgs, ExpenseServices>) => {
    const data = await services.expenseSrv.decideExpenseClaim({ services, args } as Props<
        DecideClaimArgs,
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
        useRoleAuth({ roles: [isAnyMember] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            action: z.enum(['MANAGER_APPROVE', 'FINANCE_APPROVE', 'MARK_PAID', 'REJECT']),
            note: z.string().max(500).optional(),
            paymentReference: z.string().max(100).optional(),
        })),
        expenseClaimDecide,
    ),
    config: { method: 'POST' as const, path: '/expenses/claims/:id/decision' },
};
