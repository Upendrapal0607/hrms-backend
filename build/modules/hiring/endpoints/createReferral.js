"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.referralCreate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const referralCreate = async ({ services, args }) => {
    const data = await services.hiringSrv.createReferral({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.referralCreate = referralCreate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useHiringService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.useJsonBody)((z) => ({
        jobId: z.string().min(1),
        fullName: z.string().min(2).max(120),
        email: z.string().email(),
        phone: z.string().max(40).optional(),
        notes: z.string().max(2000).optional(),
    })), exports.referralCreate),
    config: { method: 'POST', path: '/hiring/referrals' },
};
//# sourceMappingURL=createReferral.js.map