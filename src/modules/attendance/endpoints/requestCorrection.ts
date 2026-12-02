import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { useAttendanceService } from '../service';
import { AttendanceServices, CorrectionRequestArgs } from '../types';

export const requestCorrectionHandler = async ({
    services,
    args,
}: Props<CorrectionRequestArgs, AttendanceServices>) => {
    const data = await services.attendanceSrv.requestCorrection({ services, args } as Props<
        CorrectionRequestArgs,
        AttendanceServices
    >);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAttendanceService() }),
        useLogging(),
        useAuth(),
        useJsonBody((z) => ({
            attendanceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
            issueType: z.enum(['CLOCK_IN', 'CLOCK_OUT', 'BOTH']),
            requestedClockIn: z.string().optional().nullable(),
            requestedClockOut: z.string().optional().nullable(),
            reason: z.string().trim().min(1, 'Reason is required'),
        })),
        requestCorrectionHandler,
    ),
    config: { method: 'POST' as const, path: '/attendance/corrections' },
};
