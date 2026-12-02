import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useHolidayService } from '../service';
import { CreateHolidayArgs, HolidayServices } from '../types';

export const holidayCreate = async ({ services, args }: Props<CreateHolidayArgs, HolidayServices>) => {
    const data = await services.holidaySrv.createHoliday({ services, args } as Props<
        CreateHolidayArgs,
        HolidayServices
    >);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHolidayService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        useJsonBody((z) => ({
            name: z.string().trim().min(1, 'Holiday name is required'),
            holidayDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
            type: z.enum(['NATIONAL', 'REGIONAL', 'OPTIONAL']).default('NATIONAL'),
            isPublished: z.boolean().default(true),
        })),
        holidayCreate,
    ),
    config: { method: 'POST' as const, path: '/holidays' },
};
