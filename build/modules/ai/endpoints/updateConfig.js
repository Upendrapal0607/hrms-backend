"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.aiConfigUpdate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const aiConfigUpdate = async ({ services, args }) => {
    const data = await services.aiSrv.updateConfig({ services, args });
    return { data };
};
exports.aiConfigUpdate = aiConfigUpdate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useAiService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isOwnerOrSysAdmin] }), (0, hooks_1.useJsonBody)((z) => ({
        enabled: z.boolean(),
        provider: z.enum(constants_1.AI_PROVIDERS),
        modelName: z.string().min(1).max(120),
        baseUrl: z.string().max(300).nullable().optional(),
        apiKey: z.string().max(400).nullable().optional(),
    })), exports.aiConfigUpdate),
    config: { method: 'PUT', path: '/ai/config' },
};
//# sourceMappingURL=updateConfig.js.map