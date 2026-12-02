"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.listDesignationsHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const listDesignationsHandler = async ({ services }) => {
    const data = await services.settingsSrv.listDesignations();
    return { data };
};
exports.listDesignationsHandler = listDesignationsHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useSettingsService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), exports.listDesignationsHandler),
    config: { method: 'GET', path: '/lists/designations' },
};
//# sourceMappingURL=listDesignations.js.map