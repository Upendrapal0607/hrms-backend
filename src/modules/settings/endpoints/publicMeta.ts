import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { useSettingsService } from '../service';
import { SettingsBaseArgs, SettingsServices } from '../types';

export const publicMetaHandler = async ({ services }: Props<SettingsBaseArgs, SettingsServices>) => {
    const data = await services.settingsSrv.getPublicMeta();
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useSettingsService() }),
        useLogging(),
        useAuth(),
        publicMetaHandler,
    ),
    config: { method: 'GET' as const, path: '/settings/public-meta' },
};
