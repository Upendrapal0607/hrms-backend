"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usePerformanceService = exports.seedDefaultPerformance = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "seedDefaultPerformance", { enumerable: true, get: function () { return crud_1.seedDefaultPerformance; } });
const usePerformanceService = () => ({
    perfSrv: {
        listGoals: crud_1.listGoals,
        createGoal: crud_1.createGoal,
        checkInGoal: crud_1.checkInGoal,
        listOneOnOnes: crud_1.listOneOnOnes,
        createOneOnOne: crud_1.createOneOnOne,
        listCycles: crud_1.listCycles,
        createCycle: crud_1.createCycle,
        launchCycle: crud_1.launchCycle,
        listReviews: crud_1.listReviews,
        submitSelfReview: crud_1.submitSelfReview,
        submitPeerFeedback: crud_1.submitPeerFeedback,
        submitManagerReview: crud_1.submitManagerReview,
        calibrateReview: crud_1.calibrateReview,
        releaseReview: crud_1.releaseReview,
    },
});
exports.usePerformanceService = usePerformanceService;
//# sourceMappingURL=index.js.map