"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.employeeSummaryHandler = void 0;
const appError_1 = require("../../../core/errors/appError");
const auth_1 = require("../../../core/middleware/auth");
const employeeSummaryHandler = async (req, res) => {
    if (!req.user) {
        throw new appError_1.UnauthorizedError();
    }
    await Promise.resolve();
    res.json({
        data: {
            portal: 'employee',
            viewer: {
                fullName: req.user.fullName,
                employeeCode: req.user.employeeCode,
                loginRole: req.user.loginRole,
                isManager: req.user.isManager,
                isHiringManager: req.user.isHiringManager,
            },
            shiftPolicy: {
                shiftStart: '10:30',
                shiftEnd: '19:00',
                graceMinutes: 15,
                timezone: 'Asia/Kolkata',
            },
            phaseStatus: 'Phase 2 MongoDB + Node.js/TypeScript Foundation Ready (Self-service workflows arrive in Phase 3)',
        },
    });
};
exports.employeeSummaryHandler = employeeSummaryHandler;
exports.endpoint = {
    config: {
        method: 'GET',
        path: '/portal/employee-summary',
        middlewares: [auth_1.authenticateJwt],
    },
    handler: exports.employeeSummaryHandler,
};
//# sourceMappingURL=employeeSummary.js.map