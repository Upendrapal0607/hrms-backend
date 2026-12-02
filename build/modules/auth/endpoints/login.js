"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.loginHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const loginHandler = async ({ services, args }) => {
    const data = await services.authSrv.loginUser({ services, args });
    return { data };
};
exports.loginHandler = loginHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAuthService)() }), (0, hooks_1.useLogging)(), (0, hooks_1.useJsonBody)((z) => ({
        identifier: z.string().trim().min(1, 'Enter your employee ID or email.'),
        password: z.string().min(1, 'Enter your password.'),
    })), exports.loginHandler),
    config: {
        method: 'POST',
        path: '/auth/login',
    },
};
//# sourceMappingURL=login.js.map