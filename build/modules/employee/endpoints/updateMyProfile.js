"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.updateMyProfileHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const updateMyProfileHandler = async (props) => {
    const data = await props.services.employeeSrv.updateMyProfile(props);
    return { data };
};
exports.updateMyProfileHandler = updateMyProfileHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useEmployeeService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), exports.updateMyProfileHandler),
    config: { method: 'PATCH', path: '/me/profile' },
};
//# sourceMappingURL=updateMyProfile.js.map