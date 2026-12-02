"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listRecentAudits = exports.listAudits = exports.recordAudit = void 0;
const database_1 = require("../../../core/database");
const core_1 = require("../../../lib/core");
const constants_1 = require("../constants");
const recordAudit = (params) => {
    const AuditLogModel = (0, database_1.getModel)(constants_1.MODEL);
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
exports.recordAudit = recordAudit;
const listAudits = async ({ services, args }) => {
    const page = Math.max(1, Number(args.page ?? 1));
    const limit = Math.min(Math.max(1, Number(args.limit ?? constants_1.DEFAULT_AUDIT_LIMIT)), constants_1.MAX_AUDIT_LIMIT);
    const filter = {};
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
    const AuditLogModel = (0, database_1.getModel)(constants_1.MODEL);
    const [[itemsErr, items], [countErr, total], actors, areas] = await Promise.all([
        services.db.findMany(constants_1.MODEL, filter, {
            sort: { occurredAt: -1 },
            page,
            limit,
        }),
        services.db.count(constants_1.MODEL, filter),
        AuditLogModel.distinct('actorLabel').exec(),
        AuditLogModel.distinct('area').exec(),
    ]);
    if (itemsErr || countErr) {
        throw new core_1.InternalServerError('Failed to fetch audit logs', {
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
exports.listAudits = listAudits;
const listRecentAudits = (limit = constants_1.DEFAULT_AUDIT_LIMIT) => {
    const AuditLogModel = (0, database_1.getModel)(constants_1.MODEL);
    return AuditLogModel.find().sort({ occurredAt: -1 }).limit(Math.min(limit, constants_1.MAX_AUDIT_LIMIT)).lean().exec();
};
exports.listRecentAudits = listRecentAudits;
//# sourceMappingURL=crud.js.map