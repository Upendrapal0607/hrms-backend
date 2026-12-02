import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { usePayrollService } from '../service';
import { PayrollBaseArgs, PayrollServices } from '../types';

export const myTaxDeclarationGet = async ({ services, args }: Props<PayrollBaseArgs, PayrollServices>) => {
    const data = await services.payrollSrv.getMyTaxDeclaration({ services, args } as Props<
        PayrollBaseArgs,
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
        myTaxDeclarationGet,
    ),
    config: { method: 'GET' as const, path: '/payroll/tax-declarations/my' },
};
