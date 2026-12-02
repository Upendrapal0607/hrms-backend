import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useSettingsService } from '../service';
import { SettingsBaseArgs, SettingsServices } from '../types';

export const getSettingsHandler = async ({ services }: Props<SettingsBaseArgs, SettingsServices>) => {
    const data = await services.settingsSrv.getSettings();
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useSettingsService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        getSettingsHandler,
    ),
    config: { method: 'GET' as const, path: '/settings' },
};
