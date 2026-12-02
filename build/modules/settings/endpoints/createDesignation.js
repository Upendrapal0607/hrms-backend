"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.createDesignationHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const createDesignationHandler = async ({ services, args }) => {
    const data = await services.settingsSrv.createDesignation({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.createDesignationHandler = createDesignationHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useSettingsService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.useJsonBody)((z) => ({ name: z.string().trim().min(1, 'Name is required').max(120) })), exports.createDesignationHandler),
    config: { method: 'POST', path: '/lists/designations' },
};
//# sourceMappingURL=createDesignation.js.map