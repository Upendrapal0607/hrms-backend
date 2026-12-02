"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.goalCheckIn = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const goalCheckIn = async ({ services, args }) => {
    const data = await services.perfSrv.checkInGoal({ services, args });
    return { data };
};
exports.goalCheckIn = goalCheckIn;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.usePerformanceService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        note: z.string().min(2).max(1000),
        progressPercent: z.number().min(0).max(100),
        status: z.enum(constants_1.GOAL_STATUSES).optional(),
    })), exports.goalCheckIn),
    config: { method: 'POST', path: '/performance/goals/:id/check-in' },
};
//# sourceMappingURL=checkInGoal.js.map