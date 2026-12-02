"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.aiScreenCandidate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const aiScreenCandidate = async ({ services, args }) => {
    const data = await services.aiSrv.screenCandidate({ services, args });
    return { data };
};
exports.aiScreenCandidate = aiScreenCandidate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAiService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isHiringManager] }), (0, hooks_1.useJsonBody)((z) => ({ candidateId: z.string().min(1) })), exports.aiScreenCandidate),
    config: { method: 'POST', path: '/ai/screen-candidate' },
};
//# sourceMappingURL=screenCandidate.js.map