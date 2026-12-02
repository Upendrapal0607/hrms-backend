"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.countryPackPreset = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const countryPackPreset = async ({ services, args }) => {
    const data = await services.payrollSrv.getCountryPackPreset({ services, args });
    return { data };
};
exports.countryPackPreset = countryPackPreset;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.usePayrollService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAdminPortal] }), (0, hooks_1.usePathParams)((z) => ({ code: z.enum(constants_1.COUNTRY_PACK_CODES) })), exports.countryPackPreset),
    config: { method: 'GET', path: '/payroll/country-packs/:code' },
};
//# sourceMappingURL=countryPack.js.map