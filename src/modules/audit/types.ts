import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export interface AuditLogDocument extends Document {
    occurredAt: Date;
    actorUserId: string | null;
    actorLabel: string;
    area: string;
    action: string;
    targetType: string | null;
    targetId: string | null;
    summary: string;
    metadataJson: Record<string, unknown> | null;
}

export interface RecordAuditParams {
    actorUserId?: string | null;
    actorLabel: string;
    area: string;
    action: string;
    targetType?: string | null;
    targetId?: string | null;
    summary: string;
    metadata?: Record<string, unknown> | null;
}

export interface AuditListArgs {
    user: AuthContextUser;
    search?: string;
    area?: string;
    actor?: string;
    page?: number;
    limit?: number;
}

export interface AuditServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    auditSrv: {
        listAudits: (props: Props<AuditListArgs, AuditServices>) => Promise<{
            items: AuditLogDocument[];
            meta: { page: number; limit: number; total: number };
            filters: { actors: string[]; areas: string[] };
        }>;
    };
}
