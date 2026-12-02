import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { COUNTRY_PACK_CODES } from '../constants';
import { usePayrollService } from '../service';
import { CountryPackArgs, PayrollServices } from '../types';

export const countryPackPreset = async ({ services, args }: Props<CountryPackArgs, PayrollServices>) => {
    const data = await services.payrollSrv.getCountryPackPreset({ services, args } as Props<
        CountryPackArgs,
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
        useRoleAuth({ roles: [isAdminPortal] }),
        usePathParams((z) => ({ code: z.enum(COUNTRY_PACK_CODES) })),
        countryPackPreset,
    ),
    config: { method: 'GET' as const, path: '/payroll/country-packs/:code' },
};
