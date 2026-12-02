"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usePortalService = void 0;
const crud_1 = require("./crud");
const usePortalService = () => ({
    portalSrv: {
        getAdminSummary: crud_1.getAdminSummary,
        getEmployeeSummary: crud_1.getEmployeeSummary,
        getTeamSummary: crud_1.getTeamSummary,
        globalSearch: crud_1.globalSearch,
    },
});
exports.usePortalService = usePortalService;
//# sourceMappingURL=index.js.map