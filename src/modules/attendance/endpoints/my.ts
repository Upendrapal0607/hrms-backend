import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { useAttendanceService } from '../service';
import { AttendanceServices, MyAttendanceArgs } from '../types';

export const myAttendanceHandler = async ({ services, args }: Props<MyAttendanceArgs, AttendanceServices>) => {
    const data = await services.attendanceSrv.getMyAttendance({ services, args } as Props<
        MyAttendanceArgs,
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
        useQueryString((z) => ({ month: z.string().optional() })),
        myAttendanceHandler,
    ),
    config: { method: 'GET' as const, path: '/attendance/my' },
};
