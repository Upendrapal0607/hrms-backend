"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.letterIssue = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const letterIssue = async ({ services, args }) => {
    const data = await services.letterSrv.issueLetter({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.letterIssue = letterIssue;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useLetterService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.useJsonBody)((z) => ({
        employeeId: z.string().min(1),
        type: z.enum(constants_1.LETTER_TYPES),
        title: z.string().min(2).max(160),
        subject: z.string().min(2).max(200),
        bodyContent: z.string().min(10).max(20000),
        signatoryName: z.string().min(2).max(120),
        signatoryTitle: z.string().max(120).optional(),
        signatureDataUrl: z.string().nullable().optional(),
        signatureFileId: z.string().nullable().optional(),
        linkedRequestId: z.string().nullable().optional(),
    })), exports.letterIssue),
    config: { method: 'POST', path: '/letters' },
};
//# sourceMappingURL=issue.js.map