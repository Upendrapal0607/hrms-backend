import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { useExpenseService } from '../service';
import { ExpenseServices, ListAdvancesArgs } from '../types';

export const salaryAdvanceList = async ({ services, args }: Props<ListAdvancesArgs, ExpenseServices>) => {
    const data = await services.expenseSrv.listSalaryAdvances({ services, args } as Props<
        ListAdvancesArgs,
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
        useRoleAuth({ roles: [isAdminPortal] }),
        useQueryString((z) => ({ status: z.string().optional() })),
        salaryAdvanceList,
    ),
    config: { method: 'GET' as const, path: '/expenses/advances' },
};
