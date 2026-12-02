"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAuditService = exports.recordAudit = exports.listRecentAudits = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "listRecentAudits", { enumerable: true, get: function () { return crud_1.listRecentAudits; } });
Object.defineProperty(exports, "recordAudit", { enumerable: true, get: function () { return crud_1.recordAudit; } });
const useAuditService = () => ({
    auditSrv: {
        listAudits: crud_1.listAudits,
    },
});
exports.useAuditService = useAuditService;
//# sourceMappingURL=index.js.map