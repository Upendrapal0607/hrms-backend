"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.exitSettlementPdf = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const exitSettlementPdf = async ({ services, args }) => {
    const { filename, buffer } = await services.exitSrv.generateSettlementPdf({ services, args });
    return (0, core_2.binaryRes)({
        buffer,
        filename,
        contentType: 'application/pdf',
    });
};
exports.exitSettlementPdf = exitSettlementPdf;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useExitService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isAnyMember] }), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), exports.exitSettlementPdf),
    config: { method: 'GET', path: '/exits/:id/settlement-pdf' },
};
//# sourceMappingURL=settlementPdf.js.map