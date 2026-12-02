"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useFeedbackService = exports.seedDefaultFeedback = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "seedDefaultFeedback", { enumerable: true, get: function () { return crud_1.seedDefaultFeedback; } });
const useFeedbackService = () => ({
    feedbackSrv: {
        listFeedback: crud_1.listFeedback,
        createFeedback: crud_1.createFeedback,
        toggleFeedbackLike: crud_1.toggleFeedbackLike,
        deleteFeedback: crud_1.deleteFeedback,
    },
});
exports.useFeedbackService = useFeedbackService;
//# sourceMappingURL=index.js.map