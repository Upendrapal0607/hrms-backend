import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { useHolidayService } from '../service';
import { HolidayBaseArgs, HolidayServices } from '../types';

export const holidayList = async ({ services, args }: Props<HolidayBaseArgs, HolidayServices>) => {
    const data = await services.holidaySrv.listHolidays({ services, args } as Props<HolidayBaseArgs, HolidayServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHolidayService() }),
        useLogging(),
        useAuth(),
        holidayList,
    ),
    config: { method: 'GET' as const, path: '/holidays' },
};
