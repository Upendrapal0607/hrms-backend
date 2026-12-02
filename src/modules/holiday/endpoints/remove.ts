import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useHolidayService } from '../service';
import { DeleteHolidayArgs, HolidayServices } from '../types';

export const holidayRemove = async ({ services, args }: Props<DeleteHolidayArgs, HolidayServices>) => {
    const data = await services.holidaySrv.deleteHoliday({ services, args } as Props<
        DeleteHolidayArgs,
        HolidayServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHolidayService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        holidayRemove,
    ),
    config: { method: 'DELETE' as const, path: '/holidays/:id' },
};
