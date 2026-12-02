"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.createLeaveTypeHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const createLeaveTypeHandler = async ({ services, args }) => {
    const data = await services.leaveSrv.createLeaveType({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.createLeaveTypeHandler = createLeaveTypeHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useLeaveService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.useJsonBody)((z) => ({
        code: z
            .string()
            .trim()
            .regex(/^[a-z0-9_]+$/, 'Id must contain lowercase letters, digits, or _'),
        name: z.string().trim().min(1),
        isPaid: z.boolean().default(true),
        daysPerYear: z.number().min(0).default(12),
        isUnlimited: z.boolean().default(false),
        accrualType: z.enum(['YEARLY', 'MONTHLY']).default('YEARLY'),
        prorateJoinersLeavers: z.boolean().default(true),
        carryForwardMaxDays: z.number().min(0).nullable().default(null),
        allowHalfDays: z.boolean().default(true),
        allowNegativeBalance: z.boolean().default(false),
    })), exports.createLeaveTypeHandler),
    config: { method: 'POST', path: '/leave/types' },
};
//# sourceMappingURL=createType.js.map