import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { binaryRes, Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useExitService } from '../service';
import { ExitIdArgs, ExitServices } from '../types';

export const exitSettlementPdf = async ({ services, args }: Props<ExitIdArgs, ExitServices>) => {
    const { filename, buffer } = await services.exitSrv.generateSettlementPdf({ services, args } as Props<
        ExitIdArgs,
        ExitServices
    >);
    return binaryRes({
        buffer,
        filename,
        contentType: 'application/pdf',
    });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useExitService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        exitSettlementPdf,
    ),
    config: { method: 'GET' as const, path: '/exits/:id/settlement-pdf' },
};
