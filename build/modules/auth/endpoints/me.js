"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.meHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const meHandler = async ({ services, args }) => {
    const data = await services.authSrv.getProfile({ services, args });
    return { data };
};
exports.meHandler = meHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAuthService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), exports.meHandler),
    config: {
        method: 'GET',
        path: '/auth/me',
    },
};
//# sourceMappingURL=me.js.map