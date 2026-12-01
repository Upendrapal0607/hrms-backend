"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.meHandler = void 0;
const appError_1 = require("../../../core/errors/appError");
const auth_1 = require("../../../core/middleware/auth");
const service_1 = require("../service");
const meHandler = async (req, res) => {
    if (!req.user) {
        throw new appError_1.UnauthorizedError();
    }
    const profile = await (0, service_1.getProfileByUserId)(req.user.userId);
    res.json({ data: profile });
};
exports.meHandler = meHandler;
exports.endpoint = {
    config: {
        method: 'GET',
        path: '/auth/me',
        middlewares: [auth_1.authenticateJwt],
    },
    handler: exports.meHandler,
};
//# sourceMappingURL=me.js.map