"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.teamSummaryHandler = void 0;
const appError_1 = require("../../../core/errors/appError");
const auth_1 = require("../../../core/middleware/auth");
const teamSummaryHandler = async (req, res) => {
    if (!req.user) {
        throw new appError_1.UnauthorizedError();
    }
    await Promise.resolve();
    res.json({
        data: {
            manager: req.user.fullName,
            employeeCode: req.user.employeeCode,
            message: 'Manager RBAC verified. Direct report management arrives in Phase 3.',
        },
    });
};
exports.teamSummaryHandler = teamSummaryHandler;
exports.endpoint = {
    config: {
        method: 'GET',
        path: '/portal/team-summary',
        middlewares: [auth_1.authenticateJwt, auth_1.requireManager],
    },
    handler: exports.teamSummaryHandler,
};
//# sourceMappingURL=teamSummary.js.map