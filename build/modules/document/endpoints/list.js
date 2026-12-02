"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.documentList = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const documentList = async ({ services, args }) => {
    const data = await services.documentSrv.listDocuments({ services, args });
    return { data };
};
exports.documentList = documentList;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({
        ...(0, core_1.useCoreServices)(),
        ...(0, service_1.useDocumentService)(),
    }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({
        roles: [auth_1.isAnyMember],
    }), (0, hooks_1.useQueryString)((z) => ({
        category: z.enum(constants_1.DOCUMENT_CATEGORIES).optional(),
        search: z.string().optional(),
        pendingAckOnly: z.coerce.boolean().optional(),
        includeUnpublished: z.coerce.boolean().optional(),
    })), exports.documentList),
    config: {
        method: 'GET',
        path: '/documents',
    },
};
//# sourceMappingURL=list.js.map