import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin, isManager } from '../../user/auth';
import { usePerformanceService } from '../service';
import { CreateOneOnOneArgs, PerformanceServices } from '../types';

export const oneOnOneCreate = async ({ services, args }: Props<CreateOneOnOneArgs, PerformanceServices>) => {
    const data = await services.perfSrv.createOneOnOne({ services, args } as Props<
        CreateOneOnOneArgs,
        PerformanceServices
    >);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePerformanceService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isManager, isFullAdmin] }),
        useJsonBody((z) => ({
            employeeId: z.string().min(1),
            meetingDate: z.string().min(8),
            agenda: z.string().min(2).max(500),
            notes: z.string().max(4000).optional(),
            actionItems: z.array(z.object({ text: z.string(), done: z.boolean() })).optional(),
        })),
        oneOnOneCreate,
    ),
    config: { method: 'POST' as const, path: '/performance/one-on-ones' },
};
