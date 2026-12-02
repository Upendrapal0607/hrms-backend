import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useHolidayService } from '../service';
import { HolidayServices, UpdateHolidayArgs } from '../types';

export const holidayUpdate = async ({ services, args }: Props<UpdateHolidayArgs, HolidayServices>) => {
    const data = await services.holidaySrv.updateHoliday({ services, args } as Props<
        UpdateHolidayArgs,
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
        useJsonBody((z) => ({
            name: z.string().trim().min(1).optional(),
            holidayDate: z
                .string()
                .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
                .optional(),
            type: z.enum(['NATIONAL', 'REGIONAL', 'OPTIONAL']).optional(),
            isPublished: z.boolean().optional(),
        })),
        holidayUpdate,
    ),
    config: { method: 'PATCH' as const, path: '/holidays/:id' },
};
