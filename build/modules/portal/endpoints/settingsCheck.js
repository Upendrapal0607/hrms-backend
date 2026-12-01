"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.settingsCheckHandler = void 0;
const roles_1 = require("../../../core/constants/roles");
const appError_1 = require("../../../core/errors/appError");
const auth_1 = require("../../../core/middleware/auth");
const settingsCheckHandler = async (req, res) => {
    if (!req.user) {
        throw new appError_1.UnauthorizedError();
    }
    await Promise.resolve();
    res.json({
        data: {
            allowed: true,
            role: req.user.loginRole,
            message: 'Full Admin/HR Settings access verified.',
        },
    });
};
exports.settingsCheckHandler = settingsCheckHandler;
exports.endpoint = {
    config: {
        method: 'GET',
        path: '/portal/settings-check',
        middlewares: [auth_1.authenticateJwt, (0, auth_1.requireRoles)(...roles_1.FULL_ADMIN_ROLES)],
    },
    handler: exports.settingsCheckHandler,
};
//# sourceMappingURL=settingsCheck.js.map