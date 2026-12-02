"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.letterRequestReject = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const letterRequestReject = async ({ services, args }) => {
    const data = await services.letterSrv.rejectLetterRequest({ services, args });
    return { data };
};
exports.letterRequestReject = letterRequestReject;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useLetterService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({ reviewNote: z.string().max(500).optional() })), exports.letterRequestReject),
    config: { method: 'POST', path: '/letters/requests/:id/reject' },
};
//# sourceMappingURL=rejectRequest.js.map