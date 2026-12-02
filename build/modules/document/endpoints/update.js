"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.documentUpdate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const documentUpdate = async ({ services, args }) => {
    const data = await services.documentSrv.updateDocument({ services, args });
    return { data };
};
exports.documentUpdate = documentUpdate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({
        ...(0, core_1.useCoreServices)(),
        ...(0, service_1.useDocumentService)(),
    }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({
        roles: [auth_1.isFullAdmin],
    }), (0, hooks_1.usePathParams)((z) => ({
        id: z.string().min(1),
    })), (0, hooks_1.useJsonBody)((z) => ({
        title: z.string().min(2).max(160).optional(),
        category: z.enum(constants_1.DOCUMENT_CATEGORIES).optional(),
        description: z.string().max(1000).optional(),
        content: z.string().max(30000).nullable().optional(),
        targetRole: z.enum(constants_1.DOCUMENT_TARGETS).optional(),
        targetEmployeeId: z.string().nullable().optional(),
        requiresAcknowledgement: z.boolean().optional(),
        isPublished: z.boolean().optional(),
        version: z.string().max(20).optional(),
    })), exports.documentUpdate),
    config: {
        method: 'PATCH',
        path: '/documents/:id',
    },
};
//# sourceMappingURL=update.js.map