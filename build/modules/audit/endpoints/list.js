"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.listAuditLogs = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const listAuditLogs = async ({ services, args }) => {
    const result = await services.auditSrv.listAudits({ services, args });
    return {
        data: result.items,
        meta: result.meta,
        filters: result.filters,
    };
};
exports.listAuditLogs = listAuditLogs;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAuditService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.useQueryString)((z) => ({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(constants_1.DEFAULT_AUDIT_LIMIT),
        search: z.string().optional(),
        area: z.string().optional(),
        actor: z.string().optional(),
    })), exports.listAuditLogs),
    config: {
        method: 'GET',
        path: '/audit-logs',
    },
};
//# sourceMappingURL=list.js.map