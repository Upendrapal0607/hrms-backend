import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useExpenseService } from '../service';
import { ExpenseServices, RequestAdvanceArgs } from '../types';

export const salaryAdvanceRequest = async ({ services, args }: Props<RequestAdvanceArgs, ExpenseServices>) => {
    const data = await services.expenseSrv.requestSalaryAdvance({ services, args } as Props<
        RequestAdvanceArgs,
        ExpenseServices
    >);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useExpenseService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        useJsonBody((z) => ({
            amount: z.number().positive(),
            currency: z.string().max(10).default('USD'),
            reason: z.string().min(4).max(1000),
            repaymentMonths: z.number().int().min(1).max(36).default(3),
        })),
        salaryAdvanceRequest,
    ),
    config: { method: 'POST' as const, path: '/expenses/advances' },
};
