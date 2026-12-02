"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.holidayUpdate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const holidayUpdate = async ({ services, args }) => {
    const data = await services.holidaySrv.updateHoliday({ services, args });
    return { data };
};
exports.holidayUpdate = holidayUpdate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useHolidayService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), (0, hooks_1.useJsonBody)((z) => ({
        name: z.string().trim().min(1).optional(),
        holidayDate: z
            .string()
            .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')
            .optional(),
        type: z.enum(['NATIONAL', 'REGIONAL', 'OPTIONAL']).optional(),
        isPublished: z.boolean().optional(),
    })), exports.holidayUpdate),
    config: { method: 'PATCH', path: '/holidays/:id' },
};
//# sourceMappingURL=update.js.map