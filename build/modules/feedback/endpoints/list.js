"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.feedbackList = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const constants_1 = require("../constants");
const service_1 = require("../service");
const feedbackList = async ({ services, args }) => {
    const result = await services.feedbackSrv.listFeedback({ services, args });
    return {
        data: result.items,
        meta: result.meta,
    };
};
exports.feedbackList = feedbackList;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({
        ...(0, core_1.useCoreServices)(),
        ...(0, service_1.useFeedbackService)(),
    }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({
        roles: [auth_1.isAnyMember],
    }), (0, hooks_1.useQueryString)((z) => ({
        tab: z.enum(['wall', 'received', 'given', 'all']).optional(),
        type: z.enum(constants_1.FEEDBACK_TYPES).optional(),
        search: z.string().optional(),
        page: z.coerce.number().int().min(1).optional(),
        limit: z.coerce.number().int().min(1).max(100).optional(),
    })), exports.feedbackList),
    config: {
        method: 'GET',
        path: '/feedback',
    },
};
//# sourceMappingURL=list.js.map