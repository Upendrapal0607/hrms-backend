"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.openingCreate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const openingCreate = async ({ services, args }) => {
    const data = await services.hiringSrv.createOpening({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.openingCreate = openingCreate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useHiringService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.useJsonBody)((z) => ({
        title: z.string().min(2).max(160),
        department: z.string().min(2).max(100),
        location: z.string().min(2).max(120),
        employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN']).default('FULL_TIME'),
        workMode: z.enum(['ONSITE', 'HYBRID', 'REMOTE']).default('HYBRID'),
        description: z.string().min(5).max(10000),
        requirements: z.string().max(10000).optional(),
        openingsCount: z.number().int().min(1).max(100).default(1),
        hiringManagerId: z.string().nullable().optional(),
        status: z.enum(constants_1.JOB_STATUSES).default('OPEN'),
        isPublic: z.boolean().default(true),
    })), exports.openingCreate),
    config: { method: 'POST', path: '/hiring/openings' },
};
//# sourceMappingURL=createOpening.js.map