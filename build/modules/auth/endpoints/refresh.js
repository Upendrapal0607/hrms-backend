"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.refreshHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const refreshHandler = async ({ services, args }) => {
    const data = await services.authSrv.refreshSession({ services, args });
    return { data };
};
exports.refreshHandler = refreshHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAuthService)() }), (0, hooks_1.useLogging)(), (0, hooks_1.useJsonBody)((z) => ({
        refreshToken: z.string().min(1, 'Refresh token is required'),
    })), exports.refreshHandler),
    config: {
        method: 'POST',
        path: '/auth/refresh',
    },
};
//# sourceMappingURL=refresh.js.map