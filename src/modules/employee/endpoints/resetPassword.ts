import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useEmployeeService } from '../service';
import { EmployeeServices, ResetPasswordArgs } from '../types';

export const resetPasswordHandler = async ({ services, args }: Props<ResetPasswordArgs, EmployeeServices>) => {
    const data = await services.employeeSrv.resetPassword({ services, args } as Props<
        ResetPasswordArgs,
        EmployeeServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useEmployeeService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            password: z.string().min(8, 'Password must be at least 8 characters').optional(),
        })),
        resetPasswordHandler,
    ),
    config: { method: 'POST' as const, path: '/employees/:id/reset-password' },
};
