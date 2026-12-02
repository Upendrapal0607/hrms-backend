import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useQueryString, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { DOCUMENT_CATEGORIES } from '../constants';
import { useDocumentService } from '../service';
import { DocumentServices, ListDocumentsArgs } from '../types';

export const documentList = async ({ services, args }: Props<ListDocumentsArgs, DocumentServices>) => {
    const data = await services.documentSrv.listDocuments({ services, args } as Props<
        ListDocumentsArgs,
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
        useQueryString((z) => ({
            category: z.enum(DOCUMENT_CATEGORIES).optional(),
            search: z.string().optional(),
            pendingAckOnly: z.coerce.boolean().optional(),
            includeUnpublished: z.coerce.boolean().optional(),
        })),
        documentList,
    ),
    config: {
        method: 'GET' as const,
        path: '/documents',
    },
};
