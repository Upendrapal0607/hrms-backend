import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useExpenseService } from '../service';
import { ExpenseServices, ListClaimsArgs } from '../types';

export const expenseClaimList = async ({ services, args }: Props<ListClaimsArgs, ExpenseServices>) => {
    const data = await services.expenseSrv.listExpenseClaims({ services, args } as Props<
        ListClaimsArgs,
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
        useQueryString((z) => ({
            status: z.string().optional(),
            search: z.string().optional(),
        })),
        expenseClaimList,
    ),
    config: { method: 'GET' as const, path: '/expenses/claims' },
};
