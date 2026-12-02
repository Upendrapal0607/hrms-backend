import {
    calibrateReview,
    checkInGoal,
    createCycle,
    createGoal,
    createOneOnOne,
    launchCycle,
    listCycles,
    listGoals,
    listOneOnOnes,
    listReviews,
    releaseReview,
    seedDefaultPerformance,
    submitManagerReview,
    submitPeerFeedback,
    submitSelfReview,
} from './crud';

export { seedDefaultPerformance };

export const usePerformanceService = () => ({
    perfSrv: {
        listGoals,
        createGoal,
        checkInGoal,
        listOneOnOnes,
        createOneOnOne,
        listCycles,
        createCycle,
        launchCycle,
        listReviews,
        submitSelfReview,
        submitPeerFeedback,
        submitManagerReview,
        calibrateReview,
        releaseReview,
    },
});
