import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export type DocumentCategory = 'POLICY' | 'HANDBOOK' | 'TEMPLATE' | 'EMPLOYEE_DOC' | 'COMPLIANCE';
export type DocumentTarget = 'ALL' | 'MANAGERS' | 'HR_FINANCE' | 'SPECIFIC_EMPLOYEE';

export interface DocumentAcknowledgement {
    userId: string;
    employeeId: string | null;
    fullName: string;
    acknowledgedAt: Date;
}

export interface CompanyDocumentItem extends Document {
    title: string;
    category: DocumentCategory;
    description: string;
    content: string | null;
    fileId: string | null;
    fileName: string | null;
    mimeType: string | null;
    sizeBytes: number | null;
    targetRole: DocumentTarget;
    targetEmployeeId: string | null;
    requiresAcknowledgement: boolean;
    isPublished: boolean;
    version: string;
    uploadedByUserId: string;
    uploadedByName: string;
    acknowledgements: DocumentAcknowledgement[];
    createdAt: Date;
    updatedAt: Date;
}

export interface ListDocumentsArgs {
    user: AuthContextUser;
    category?: DocumentCategory;
    search?: string;
    pendingAckOnly?: boolean;
    includeUnpublished?: boolean;
}

export interface CreateDocumentArgs {
    user: AuthContextUser;
    title: string;
    category: DocumentCategory;
    description?: string;
    content?: string | null;
    fileId?: string | null;
    fileName?: string | null;
    mimeType?: string | null;
    sizeBytes?: number | null;
    targetRole: DocumentTarget;
    targetEmployeeId?: string | null;
    requiresAcknowledgement: boolean;
    isPublished: boolean;
    version?: string;
}

export interface UpdateDocumentArgs extends Partial<Omit<CreateDocumentArgs, 'user'>> {
    user: AuthContextUser;
    id: string;
}

export interface DocumentIdArgs {
    user: AuthContextUser;
    id: string;
}

export interface DocumentServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    documentSrv: {
        listDocuments: (p: Props<ListDocumentsArgs, DocumentServices>) => Promise<unknown[]>;
        createDocument: (p: Props<CreateDocumentArgs, DocumentServices>) => Promise<unknown>;
        updateDocument: (p: Props<UpdateDocumentArgs, DocumentServices>) => Promise<unknown>;
        acknowledgeDocument: (p: Props<DocumentIdArgs, DocumentServices>) => Promise<unknown>;
        getAcknowledgements: (p: Props<DocumentIdArgs, DocumentServices>) => Promise<unknown>;
        deleteDocument: (p: Props<DocumentIdArgs, DocumentServices>) => Promise<{ deleted: boolean }>;
    };
}
