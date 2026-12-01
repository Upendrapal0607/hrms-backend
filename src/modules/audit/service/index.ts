import { getModel } from '../../../core/database';
import { DEFAULT_AUDIT_LIMIT, MAX_AUDIT_LIMIT, MODEL } from '../constants';
import { AuditLogDocument, RecordAuditParams } from '../types';

export const recordAudit = (params: RecordAuditParams): Promise<AuditLogDocument> => {
    const AuditLogModel = getModel<AuditLogDocument>(MODEL);
    return AuditLogModel.create({
        actorUserId: params.actorUserId ?? null,
        actorLabel: params.actorLabel,
        area: params.area,
        action: params.action,
        targetType: params.targetType ?? null,
        targetId: params.targetId ?? null,
        summary: params.summary,
        metadataJson: params.metadata ?? null,
    });
};

export const listRecentAudits = (limit = DEFAULT_AUDIT_LIMIT) => {
    const AuditLogModel = getModel<AuditLogDocument>(MODEL);
    return AuditLogModel.find().sort({ occurredAt: -1 }).limit(Math.min(limit, MAX_AUDIT_LIMIT)).lean().exec();
};
