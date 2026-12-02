"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.reviewSubmitSelf = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const reviewSubmitSelf = async ({ services, args }) => {
    const data = await services.perfSrv.submitSelfReview({ services, args });
    return { data };
};
exports.reviewSubmitSelf = reviewSubmitSelf;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.usePerformanceService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        summary: z.string().min(4).max(5000),
        rating: z.number().min(1).max(5),
    })), exports.reviewSubmitSelf),
    config: { method: 'POST', path: '/performance/reviews/:id/self' },
};
//# sourceMappingURL=submitSelf.js.map