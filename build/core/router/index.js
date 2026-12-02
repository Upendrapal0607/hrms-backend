"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addRoutes = addRoutes;
const asyncHandler_1 = require("../../utils/asyncHandler");
/**
 * Registers module endpoints onto an Express Router (matching webapp-node's addRoutes pattern).
 */
function addRoutes(router, endpoints) {
    for (const ep of endpoints) {
        const method = ep.config.method.toLowerCase();
        const middlewares = ep.config.middlewares ?? [];
        if (middlewares.length > 0) {
            router[method](ep.config.path, ...middlewares, (0, asyncHandler_1.asyncHandler)(ep.handler));
        }
        else {
            router[method](ep.config.path, (0, asyncHandler_1.asyncHandler)(ep.handler));
        }
    }
    return router;
}
//# sourceMappingURL=index.js.map