import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useSettingsService } from '../service';
import { DeleteListItemArgs, SettingsServices } from '../types';

export const deleteDesignationHandler = async ({ services, args }: Props<DeleteListItemArgs, SettingsServices>) => {
    const data = await services.settingsSrv.deleteDesignation({ services, args } as Props<
        DeleteListItemArgs,
        SettingsServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useSettingsService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        deleteDesignationHandler,
    ),
    config: { method: 'DELETE' as const, path: '/lists/designations/:id' },
};
