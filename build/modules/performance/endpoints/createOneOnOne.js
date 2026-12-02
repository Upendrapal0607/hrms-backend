"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.oneOnOneCreate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const oneOnOneCreate = async ({ services, args }) => {
    const data = await services.perfSrv.createOneOnOne({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.oneOnOneCreate = oneOnOneCreate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.usePerformanceService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isManager, auth_1.isFullAdmin] }), (0, hooks_1.useJsonBody)((z) => ({
        employeeId: z.string().min(1),
        meetingDate: z.string().min(8),
        agenda: z.string().min(2).max(500),
        notes: z.string().max(4000).optional(),
        actionItems: z.array(z.object({ text: z.string(), done: z.boolean() })).optional(),
    })), exports.oneOnOneCreate),
    config: { method: 'POST', path: '/performance/one-on-ones' },
};
//# sourceMappingURL=createOneOnOne.js.map