"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.healthCheck = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const healthCheck = async ({ services, args }) => {
    const data = await services.healthSrv.getStatus({ services, args });
    return { data };
};
exports.healthCheck = healthCheck;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useHealthService)() }), (0, hooks_1.useLogging)(), exports.healthCheck),
    config: {
        method: 'GET',
        path: '/health',
    },
};
//# sourceMappingURL=check.js.map