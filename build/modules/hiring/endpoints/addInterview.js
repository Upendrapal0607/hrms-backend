"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.candidateAddInterview = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const candidateAddInterview = async ({ services, args }) => {
    const data = await services.hiringSrv.addInterview({ services, args });
    return { data };
};
exports.candidateAddInterview = candidateAddInterview;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useHiringService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isHiringManager] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        roundName: z.string().min(2).max(120),
        scheduledAt: z.string().min(4),
        interviewerName: z.string().min(2).max(120),
        rating: z.number().int().min(1).max(5).nullable().optional(),
        feedback: z.string().max(2000).optional(),
    })), exports.candidateAddInterview),
    config: { method: 'POST', path: '/hiring/candidates/:id/interviews' },
};
//# sourceMappingURL=addInterview.js.map