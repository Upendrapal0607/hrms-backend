"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.listAuditLogs = void 0;
const roles_1 = require("../../../core/constants/roles");
const auth_1 = require("../../../core/middleware/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const listAuditLogs = async (req, res) => {
    const rawLimit = Number(req.query.limit || constants_1.DEFAULT_AUDIT_LIMIT);
    const logs = await (0, service_1.listRecentAudits)(Number.isFinite(rawLimit) && rawLimit > 0 ? rawLimit : constants_1.DEFAULT_AUDIT_LIMIT);
    res.json({ data: logs });
};
exports.listAuditLogs = listAuditLogs;
exports.endpoint = {
    config: {
        method: 'GET',
        path: '/audit-logs',
        middlewares: [auth_1.authenticateJwt, (0, auth_1.requireRoles)(...roles_1.FULL_ADMIN_ROLES)],
    },
    handler: exports.listAuditLogs,
};
//# sourceMappingURL=list.js.map