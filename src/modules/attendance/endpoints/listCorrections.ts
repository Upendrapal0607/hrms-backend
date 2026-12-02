import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { useAttendanceService } from '../service';
import { AttendanceBaseArgs, AttendanceServices } from '../types';

export const listCorrectionsHandler = async ({ services, args }: Props<AttendanceBaseArgs, AttendanceServices>) => {
    const data = await services.attendanceSrv.listCorrectionRequests({ services, args } as Props<
        AttendanceBaseArgs,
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
        useRoleAuth({ roles: [isAdminPortal] }),
        listCorrectionsHandler,
    ),
    config: { method: 'GET' as const, path: '/attendance/corrections' },
};
