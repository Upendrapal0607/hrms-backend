import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useDocumentService } from '../service';
import { DocumentIdArgs, DocumentServices } from '../types';

export const documentAcknowledge = async ({ services, args }: Props<DocumentIdArgs, DocumentServices>) => {
    const data = await services.documentSrv.acknowledgeDocument({ services, args } as Props<
        DocumentIdArgs,
        DocumentServices
    >);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({
            ...useCoreServices(),
            ...useDocumentService(),
        }),
        useLogging(),
        useAuth(),
        useRoleAuth({
            roles: [isAnyMember],
        }),
        usePathParams((z) => ({
            id: z.string().min(1),
        })),
        documentAcknowledge,
    ),
    config: {
        method: 'POST' as const,
        path: '/documents/:id/acknowledge',
    },
};
