import { FilterQuery } from 'mongoose';
import { getModel } from '../../../core/database';
import { InternalServerError, Props } from '../../../lib/core';
import { DEFAULT_AUDIT_LIMIT, MAX_AUDIT_LIMIT, MODEL } from '../constants';
import { AuditListArgs, AuditLogDocument, AuditServices, RecordAuditParams } from '../types';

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

export const listAudits = async ({ services, args }: Props<AuditListArgs, AuditServices>) => {
    const page = Math.max(1, Number(args.page ?? 1));
    const limit = Math.min(Math.max(1, Number(args.limit ?? DEFAULT_AUDIT_LIMIT)), MAX_AUDIT_LIMIT);

    const filter: FilterQuery<AuditLogDocument> = {};
    if (args.area && args.area !== 'all') {
        filter.area = args.area;
    }
    if (args.actor && args.actor !== 'all') {
        filter.actorLabel = args.actor;
    }
    if (args.search && args.search.trim()) {
        const rx = new RegExp(args.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ actorLabel: rx }, { action: rx }, { targetId: rx }, { summary: rx }];
    }

    const AuditLogModel = getModel<AuditLogDocument>(MODEL);
    const [[itemsErr, items], [countErr, total], actors, areas] = await Promise.all([
        services.db.findMany<AuditLogDocument>(MODEL, filter, {
            sort: { occurredAt: -1 },
            page,
            limit,
        }),
        services.db.count(MODEL, filter),
        AuditLogModel.distinct('actorLabel').exec(),
        AuditLogModel.distinct('area').exec(),
    ]);

    if (itemsErr || countErr) {
        throw new InternalServerError('Failed to fetch audit logs', {
            cause: itemsErr ?? countErr,
            key: 'backend.audit.list.db-error',
        });
    }

    return {
        items: items ?? [],
        meta: { page, limit, total: total ?? 0 },
        filters: { actors: actors.sort(), areas: areas.sort() },
    };
};

export const listRecentAudits = (limit = DEFAULT_AUDIT_LIMIT) => {
    const AuditLogModel = getModel<AuditLogDocument>(MODEL);
    return AuditLogModel.find().sort({ occurredAt: -1 }).limit(Math.min(limit, MAX_AUDIT_LIMIT)).lean().exec();
};
