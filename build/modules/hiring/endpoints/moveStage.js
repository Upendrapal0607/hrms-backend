"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.candidateMoveStage = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const candidateMoveStage = async ({ services, args }) => {
    const data = await services.hiringSrv.moveStage({ services, args });
    return { data };
};
exports.candidateMoveStage = candidateMoveStage;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useHiringService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isHiringManager] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        stage: z.enum(constants_1.CANDIDATE_STAGES),
        notes: z.string().max(2000).optional(),
        offerSalaryCtc: z.number().min(0).nullable().optional(),
    })), exports.candidateMoveStage),
    config: { method: 'POST', path: '/hiring/candidates/:id/stage' },
};
//# sourceMappingURL=moveStage.js.map