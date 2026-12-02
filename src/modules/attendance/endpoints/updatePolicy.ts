import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useAttendanceService } from '../service';
import { AttendanceBaseArgs, AttendanceServices } from '../types';

export const updatePolicyHandler = async (
    props: Props<AttendanceBaseArgs, AttendanceServices> & { request: { body: unknown } },
) => {
    const data = await props.services.attendanceSrv.updatePolicy(props);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useAttendanceService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        updatePolicyHandler,
    ),
    config: { method: 'PUT' as const, path: '/attendance/policy' },
};
