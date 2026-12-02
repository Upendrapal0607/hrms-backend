import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useAttendanceService } from '../service';
import { AttendanceServices, ManualAttendanceArgs } from '../types';

export const manualAttendanceHandler = async ({ services, args }: Props<ManualAttendanceArgs, AttendanceServices>) => {
    const data = await services.attendanceSrv.adminUpsertAttendance({ services, args } as Props<
        ManualAttendanceArgs,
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
        useJsonBody((z) => ({
            employeeId: z.string().min(1),
            attendanceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
            clockInTime: z.string().regex(/^\d{2}:\d{2}$/),
            clockOutTime: z
                .string()
                .regex(/^\d{2}:\d{2}$/)
                .optional()
                .nullable(),
            reason: z.string().trim().min(1, 'Reason is required'),
        })),
        manualAttendanceHandler,
    ),
    config: { method: 'POST' as const, path: '/attendance/manual' },
};
