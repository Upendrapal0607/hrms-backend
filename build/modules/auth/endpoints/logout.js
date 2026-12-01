"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.logoutHandler = void 0;
const appError_1 = require("../../../core/errors/appError");
const auth_1 = require("../../../core/middleware/auth");
const service_1 = require("../service");
const logoutHandler = async (req, res) => {
    if (!req.user) {
        throw new appError_1.UnauthorizedError();
    }
    const result = await (0, service_1.logoutUser)(req.user.userId);
    res.json({ data: result });
};
exports.logoutHandler = logoutHandler;
exports.endpoint = {
    config: {
        method: 'POST',
        path: '/auth/logout',
        middlewares: [auth_1.authenticateJwt],
    },
    handler: exports.logoutHandler,
};
//# sourceMappingURL=logout.js.map