"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.listLeaveTypesHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const listLeaveTypesHandler = async ({ services, args }) => {
    const data = await services.leaveSrv.listLeaveTypes({ services, args });
    return { data };
};
exports.listLeaveTypesHandler = listLeaveTypesHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useLeaveService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, hooks_1.useQueryString)((z) => ({
        includeArchived: z
            .enum(['true', 'false'])
            .optional()
            .transform((v) => v === 'true'),
    })), exports.listLeaveTypesHandler),
    config: { method: 'GET', path: '/leave/types' },
};
//# sourceMappingURL=listTypes.js.map