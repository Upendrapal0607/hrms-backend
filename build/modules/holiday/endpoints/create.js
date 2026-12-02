"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.holidayCreate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const holidayCreate = async ({ services, args }) => {
    const data = await services.holidaySrv.createHoliday({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.holidayCreate = holidayCreate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useHolidayService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.useJsonBody)((z) => ({
        name: z.string().trim().min(1, 'Holiday name is required'),
        holidayDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
        type: z.enum(['NATIONAL', 'REGIONAL', 'OPTIONAL']).default('NATIONAL'),
        isPublished: z.boolean().default(true),
    })), exports.holidayCreate),
    config: { method: 'POST', path: '/holidays' },
};
//# sourceMappingURL=create.js.map