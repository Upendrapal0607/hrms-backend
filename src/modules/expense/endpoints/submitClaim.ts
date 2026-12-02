import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { EXPENSE_CATEGORIES } from '../constants';
import { useExpenseService } from '../service';
import { ExpenseServices, SubmitClaimArgs } from '../types';

export const expenseClaimSubmit = async ({ services, args }: Props<SubmitClaimArgs, ExpenseServices>) => {
    const data = await services.expenseSrv.submitExpenseClaim({ services, args } as Props<
        SubmitClaimArgs,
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
            title: z.string().min(2).max(160),
            currency: z.string().max(10).default('USD'),
            bills: z
                .array(
                    z.object({
                        billDate: z.string().min(8),
                        category: z.enum(EXPENSE_CATEGORIES),
                        description: z.string().min(2).max(300),
                        amount: z.number().positive(),
                        receiptFileId: z.string().nullable().optional(),
                    }),
                )
                .min(1),
        })),
        expenseClaimSubmit,
    ),
    config: { method: 'POST' as const, path: '/expenses/claims' },
};
