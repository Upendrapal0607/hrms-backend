"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.publicApply = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const publicApply = async ({ services, args }) => {
    const data = await services.hiringSrv.applyPublic({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.publicApply = publicApply;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useHiringService)() }), (0, hooks_1.useLogging)(), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        fullName: z.string().min(2).max(120),
        email: z.string().email(),
        phone: z.string().max(40).optional(),
        resumeFileId: z.string().nullable().optional(),
        resumeUrl: z.string().max(500).nullable().optional(),
        notes: z.string().max(2000).optional(),
    })), exports.publicApply),
    config: { method: 'POST', path: '/careers/openings/:id/apply' },
};
//# sourceMappingURL=publicApply.js.map