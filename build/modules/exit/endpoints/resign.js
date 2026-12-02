"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.exitResign = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const exitResign = async ({ services, args }) => {
    const data = await services.exitSrv.submitResignation({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.exitResign = exitResign;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useExitService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.useJsonBody)((z) => ({
        reason: z.string().min(4).max(2000),
        proposedLwd: z.string().min(8),
        exitType: z.enum(constants_1.EXIT_TYPES).optional(),
    })), exports.exitResign),
    config: { method: 'POST', path: '/exits/resign' },
};
//# sourceMappingURL=resign.js.map