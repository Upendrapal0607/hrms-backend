"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.documentCreate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const documentCreate = async ({ services, args }) => {
    const data = await services.documentSrv.createDocument({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.documentCreate = documentCreate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({
        ...(0, core_1.useCoreServices)(),
        ...(0, service_1.useDocumentService)(),
    }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({
        roles: [auth_1.isFullAdmin],
    }), (0, hooks_1.useJsonBody)((z) => ({
        title: z.string().min(2).max(160),
        category: z.enum(constants_1.DOCUMENT_CATEGORIES).default('POLICY'),
        description: z.string().max(1000).optional(),
        content: z.string().max(30000).nullable().optional(),
        fileId: z.string().nullable().optional(),
        fileName: z.string().nullable().optional(),
        mimeType: z.string().nullable().optional(),
        sizeBytes: z.number().nullable().optional(),
        targetRole: z.enum(constants_1.DOCUMENT_TARGETS).default('ALL'),
        targetEmployeeId: z.string().nullable().optional(),
        requiresAcknowledgement: z.boolean().default(false),
        isPublished: z.boolean().default(true),
        version: z.string().max(20).optional(),
    })), exports.documentCreate),
    config: {
        method: 'POST',
        path: '/documents',
    },
};
//# sourceMappingURL=create.js.map