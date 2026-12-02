"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.publicOpeningsList = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const publicOpeningsList = async ({ services, args }) => {
    const data = await services.hiringSrv.listPublicOpenings({ services, args });
    return { data };
};
exports.publicOpeningsList = publicOpeningsList;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useHiringService)() }), (0, hooks_1.useLogging)(), exports.publicOpeningsList),
    config: { method: 'GET', path: '/careers/openings' },
};
//# sourceMappingURL=publicOpenings.js.map