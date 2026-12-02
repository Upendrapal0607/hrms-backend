import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isAdminPortal } from '../../user/auth';
import { useAttendanceService } from '../service';
import { AttendanceServices, ListAttendanceArgs } from '../types';

export const listAttendanceHandler = async ({ services, args }: Props<ListAttendanceArgs, AttendanceServices>) => {
    const data = await services.attendanceSrv.listAdminAttendance({ services, args } as Props<
        ListAttendanceArgs,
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
        useQueryString((z) => ({
            employeeId: z.string().optional(),
            search: z.string().optional(),
            from: z.string().optional(),
            to: z.string().optional(),
        })),
        listAttendanceHandler,
    ),
    config: { method: 'GET' as const, path: '/attendance' },
};
