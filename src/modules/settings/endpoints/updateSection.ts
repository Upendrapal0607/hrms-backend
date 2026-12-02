import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useSettingsService } from '../service';
import { SettingsServices, UpdateSectionArgs } from '../types';

export const updateSectionHandler = async (
    props: Props<UpdateSectionArgs, SettingsServices> & { request: { body: unknown } },
) => {
    const data = await props.services.settingsSrv.updateSection(props);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useSettingsService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        usePathParams((z) => ({ section: z.string().min(1) })),
        updateSectionHandler,
    ),
    config: { method: 'PUT' as const, path: '/settings/:section' },
};
