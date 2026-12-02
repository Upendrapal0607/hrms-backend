import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useExpenseService } from '../service';
import { ExpenseBaseArgs, ExpenseServices } from '../types';

export const myExpenses = async ({ services, args }: Props<ExpenseBaseArgs, ExpenseServices>) => {
    const data = await services.expenseSrv.getMyExpensesData({ services, args } as Props<
        ExpenseBaseArgs,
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
        myExpenses,
    ),
    config: { method: 'GET' as const, path: '/expenses/my' },
};
