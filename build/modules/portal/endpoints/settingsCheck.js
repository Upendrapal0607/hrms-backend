"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.settingsCheckHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const settingsCheckHandler = ({ args }) => ({
    data: {
        allowed: true,
        role: args.user.loginRole,
        message: 'Full Admin/HR Settings access verified.',
    },
});
exports.settingsCheckHandler = settingsCheckHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), exports.settingsCheckHandler),
    config: {
        method: 'GET',
        path: '/portal/settings-check',
    },
};
//# sourceMappingURL=settingsCheck.js.map