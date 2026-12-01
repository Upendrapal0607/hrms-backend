"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.loginHandler = void 0;
const validate_1 = require("../../../core/middleware/validate");
const constants_1 = require("../constants");
const service_1 = require("../service");
const loginHandler = async (req, res) => {
    const { identifier, password } = req.body;
    const result = await (0, service_1.loginUser)(identifier, password);
    res.json({ data: result });
};
exports.loginHandler = loginHandler;
exports.endpoint = {
    config: {
        method: 'POST',
        path: '/auth/login',
        middlewares: [(0, validate_1.validate)(constants_1.loginBodySchema)],
    },
    handler: exports.loginHandler,
};
//# sourceMappingURL=login.js.map