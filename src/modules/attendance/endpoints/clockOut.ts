import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { useAttendanceService } from '../service';
import { AttendanceBaseArgs, AttendanceServices } from '../types';

export const clockOutHandler = async ({ services, args }: Props<AttendanceBaseArgs, AttendanceServices>) => {
    const data = await services.attendanceSrv.clockOut({ services, args } as Props<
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
        clockOutHandler,
    ),
    config: { method: 'POST' as const, path: '/attendance/clock-out' },
};
