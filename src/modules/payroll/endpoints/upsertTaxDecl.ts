import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { usePayrollService } from '../service';
import { PayrollServices, UpsertTaxDeclArgs } from '../types';

export const myTaxDeclarationUpsert = async ({ services, args }: Props<UpsertTaxDeclArgs, PayrollServices>) => {
    const data = await services.payrollSrv.upsertMyTaxDeclaration({ services, args } as Props<
        UpsertTaxDeclArgs,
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
        useRoleAuth({ roles: [isAnyMember] }),
        useJsonBody((z) => ({
            financialYear: z.string().min(4),
            regimeId: z.string().min(1),
            sections: z.array(
                z.object({
                    code: z.string().min(1),
                    label: z.string().min(1),
                    declaredAmount: z.number().min(0),
                }),
            ),
        })),
        myTaxDeclarationUpsert,
    ),
    config: { method: 'POST' as const, path: '/payroll/tax-declarations/my' },
};
