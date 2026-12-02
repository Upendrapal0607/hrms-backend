"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.updatePolicyHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const updatePolicyHandler = async (props) => {
    const data = await props.services.attendanceSrv.updatePolicy(props);
    return { data };
};
exports.updatePolicyHandler = updatePolicyHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAttendanceService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), exports.updatePolicyHandler),
    config: { method: 'PUT', path: '/attendance/policy' },
};
//# sourceMappingURL=updatePolicy.js.map