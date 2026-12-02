import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useAttendanceService } from '../service';
import { AttendanceServices, CorrectionDecisionArgs } from '../types';

export const decideCorrectionHandler = async ({
    services,
    args,
}: Props<CorrectionDecisionArgs, AttendanceServices>) => {
    const data = await services.attendanceSrv.decideCorrectionRequest({ services, args } as Props<
        CorrectionDecisionArgs,
        AttendanceServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAttendanceService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        useJsonBody((z) => ({ decision: z.enum(['APPROVED', 'REJECTED']) })),
        decideCorrectionHandler,
    ),
    config: { method: 'POST' as const, path: '/attendance/corrections/:id/decision' },
};
