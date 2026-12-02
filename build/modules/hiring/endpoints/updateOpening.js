"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.openingUpdate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const openingUpdate = async ({ services, args }) => {
    const data = await services.hiringSrv.updateOpening({ services, args });
    return { data };
};
exports.openingUpdate = openingUpdate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useHiringService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        title: z.string().min(2).max(160).optional(),
        department: z.string().optional(),
        location: z.string().optional(),
        status: z.enum(constants_1.JOB_STATUSES).optional(),
        isPublic: z.boolean().optional(),
        openingsCount: z.number().int().min(1).optional(),
    })), exports.openingUpdate),
    config: { method: 'PATCH', path: '/hiring/openings/:id' },
};
//# sourceMappingURL=updateOpening.js.map