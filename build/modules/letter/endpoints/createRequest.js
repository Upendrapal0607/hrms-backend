"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.letterRequestCreate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const letterRequestCreate = async ({ services, args }) => {
    const data = await services.letterSrv.requestLetter({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.letterRequestCreate = letterRequestCreate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useLetterService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.useJsonBody)((z) => ({
        type: z.enum(constants_1.LETTER_TYPES),
        purpose: z.string().min(4).max(1000),
    })), exports.letterRequestCreate),
    config: { method: 'POST', path: '/letters/requests' },
};
//# sourceMappingURL=createRequest.js.map