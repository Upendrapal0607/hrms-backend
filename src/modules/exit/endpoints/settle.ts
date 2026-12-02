import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFinanceOrOwner, isFullAdmin } from '../../user/auth';
import { useExitService } from '../service';
import { ExitServices, SettleExitArgs } from '../types';

export const exitSettle = async ({ services, args }: Props<SettleExitArgs, ExitServices>) => {
    const data = await services.exitSrv.calculateAndSettle({ services, args } as Props<SettleExitArgs, ExitServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useExitService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFinanceOrOwner, isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({
            unpaidSalaryDays: z.number().min(0).max(60),
            leaveEncashmentDays: z.number().min(0).max(365),
            bonusOrReimbursement: z.number().min(0).optional(),
            noticeShortfallRecovery: z.number().min(0).optional(),
            assetRecovery: z.number().min(0).optional(),
            deactivateEmployee: z.boolean().optional(),
        })),
        exitSettle,
    ),
    config: { method: 'POST' as const, path: '/exits/:id/settlement' },
};
