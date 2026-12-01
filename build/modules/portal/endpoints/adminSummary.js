"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.adminSummaryHandler = void 0;
const roles_1 = require("../../../core/constants/roles");
const appError_1 = require("../../../core/errors/appError");
const auth_1 = require("../../../core/middleware/auth");
const service_1 = require("../../user/service");
const adminSummaryHandler = async (req, res) => {
    if (!req.user) {
        throw new appError_1.UnauthorizedError();
    }
    const totalAccounts = await (0, service_1.countUsers)();
    const isFinanceOnly = req.user.loginRole === roles_1.LoginRole.FINANCE;
    res.json({
        data: {
            portal: 'admin',
            viewerRole: req.user.loginRole,
            restrictedFinanceView: isFinanceOnly,
            capabilities: {
                canOnboard: !isFinanceOnly,
                canApproveLeave: !isFinanceOnly,
                canAccessSettings: !isFinanceOnly,
                canAccessAuditLog: !isFinanceOnly,
                canManagePayroll: true,
                canManageExpenses: true,
                canManageExits: true,
            },
            metrics: {
                totalAccounts,
                presentToday: 0,
                workingNow: 0,
                onLeave: isFinanceOnly ? null : 0,
            },
            phaseStatus: 'Phase 2 MongoDB + Node.js/TypeScript Foundation Ready (Module metrics arrive in Phase 3)',
        },
    });
};
exports.adminSummaryHandler = adminSummaryHandler;
exports.endpoint = {
    config: {
        method: 'GET',
        path: '/portal/admin-summary',
        middlewares: [auth_1.authenticateJwt, (0, auth_1.requireRoles)(...roles_1.ADMIN_PORTAL_ROLES)],
    },
    handler: exports.adminSummaryHandler,
};
//# sourceMappingURL=adminSummary.js.map