"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addRoutes = addRoutes;
const asyncHandler_1 = require("../../utils/asyncHandler");
/**
 * Registers module endpoints onto an Express Router (inspired by webapp-node's addRoutes).
 */
function addRoutes(router, endpoints) {
    for (const ep of endpoints) {
        const method = ep.config.method.toLowerCase();
        const middlewares = ep.config.middlewares ?? [];
        router[method](ep.config.path, ...middlewares, (0, asyncHandler_1.asyncHandler)(ep.handler));
    }
    return router;
}
//# sourceMappingURL=index.js.map