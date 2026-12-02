import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { DOCUMENT_CATEGORIES, DOCUMENT_TARGETS } from '../constants';
import { useDocumentService } from '../service';
import { CreateDocumentArgs, DocumentServices } from '../types';

export const documentCreate = async ({ services, args }: Props<CreateDocumentArgs, DocumentServices>) => {
    const data = await services.documentSrv.createDocument({ services, args } as Props<
        CreateDocumentArgs,
        DocumentServices
    >);
    return res(201, { data });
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
        useJsonBody((z) => ({
            title: z.string().min(2).max(160),
            category: z.enum(DOCUMENT_CATEGORIES).default('POLICY'),
            description: z.string().max(1000).optional(),
            content: z.string().max(30000).nullable().optional(),
            fileId: z.string().nullable().optional(),
            fileName: z.string().nullable().optional(),
            mimeType: z.string().nullable().optional(),
            sizeBytes: z.number().nullable().optional(),
            targetRole: z.enum(DOCUMENT_TARGETS).default('ALL'),
            targetEmployeeId: z.string().nullable().optional(),
            requiresAcknowledgement: z.boolean().default(false),
            isPublished: z.boolean().default(true),
            version: z.string().max(20).optional(),
        })),
        documentCreate,
    ),
    config: {
        method: 'POST' as const,
        path: '/documents',
    },
};
