"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.refreshHandler = void 0;
const validate_1 = require("../../../core/middleware/validate");
const constants_1 = require("../constants");
const service_1 = require("../service");
const refreshHandler = async (req, res) => {
    const { refreshToken } = req.body;
    const result = await (0, service_1.refreshSession)(refreshToken);
    res.json({ data: result });
};
exports.refreshHandler = refreshHandler;
exports.endpoint = {
    config: {
        method: 'POST',
        path: '/auth/refresh',
        middlewares: [(0, validate_1.validate)(constants_1.refreshBodySchema)],
    },
    handler: exports.refreshHandler,
};
//# sourceMappingURL=refresh.js.map