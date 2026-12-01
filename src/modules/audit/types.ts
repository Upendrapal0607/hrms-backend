import { Document } from 'mongoose';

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
