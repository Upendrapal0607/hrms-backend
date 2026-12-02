"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.feedbackCreate = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const feedbackCreate = async ({ services, args }) => {
    const item = await services.feedbackSrv.createFeedback({ services, args });
    return (0, core_2.res)(201, { data: item });
};
exports.feedbackCreate = feedbackCreate;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({
        ...(0, core_1.useCoreServices)(),
        ...(0, service_1.useFeedbackService)(),
    }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({
        roles: [auth_1.isAnyMember],
    }), (0, hooks_1.useJsonBody)((z) => ({
        recipientEmployeeId: z.string().min(1),
        type: z.enum(constants_1.FEEDBACK_TYPES).default('PRAISE'),
        visibility: z.enum(constants_1.FEEDBACK_VISIBILITIES).default('PUBLIC'),
        badge: z.string().max(60).nullable().optional(),
        message: z.string().min(3).max(2000),
        tags: z.array(z.string().max(40)).max(8).optional(),
    })), exports.feedbackCreate),
    config: {
        method: 'POST',
        path: '/feedback',
    },
};
//# sourceMappingURL=create.js.map