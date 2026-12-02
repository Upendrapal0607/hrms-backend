import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { DOCUMENT_CATEGORIES, DOCUMENT_TARGETS } from '../constants';
import { useDocumentService } from '../service';
import { DocumentServices, UpdateDocumentArgs } from '../types';

export const documentUpdate = async ({ services, args }: Props<UpdateDocumentArgs, DocumentServices>) => {
    const data = await services.documentSrv.updateDocument({ services, args } as Props<
        UpdateDocumentArgs,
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
            roles: [isFullAdmin],
        }),
        usePathParams((z) => ({
            id: z.string().min(1),
        })),
        useJsonBody((z) => ({
            title: z.string().min(2).max(160).optional(),
            category: z.enum(DOCUMENT_CATEGORIES).optional(),
            description: z.string().max(1000).optional(),
            content: z.string().max(30000).nullable().optional(),
            targetRole: z.enum(DOCUMENT_TARGETS).optional(),
            targetEmployeeId: z.string().nullable().optional(),
            requiresAcknowledgement: z.boolean().optional(),
            isPublished: z.boolean().optional(),
            version: z.string().max(20).optional(),
        })),
        documentUpdate,
    ),
    config: {
        method: 'PATCH' as const,
        path: '/documents/:id',
    },
};
