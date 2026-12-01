"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listRecentAudits = exports.recordAudit = void 0;
const database_1 = require("../../../core/database");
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
const listRecentAudits = (limit = constants_1.DEFAULT_AUDIT_LIMIT) => {
    const AuditLogModel = (0, database_1.getModel)(constants_1.MODEL);
    return AuditLogModel.find().sort({ occurredAt: -1 }).limit(Math.min(limit, constants_1.MAX_AUDIT_LIMIT)).lean().exec();
};
exports.listRecentAudits = listRecentAudits;
//# sourceMappingURL=index.js.map