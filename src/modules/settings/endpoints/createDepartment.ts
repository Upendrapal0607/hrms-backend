import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { useSettingsService } from '../service';
import { CreateListItemArgs, SettingsServices } from '../types';

export const createDepartmentHandler = async ({ services, args }: Props<CreateListItemArgs, SettingsServices>) => {
    const data = await services.settingsSrv.createDepartment({ services, args } as Props<
        CreateListItemArgs,
        SettingsServices
    >);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useSettingsService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        useJsonBody((z) => ({ name: z.string().trim().min(1, 'Name is required').max(120) })),
        createDepartmentHandler,
    ),
    config: { method: 'POST' as const, path: '/lists/departments' },
};
