import { createFeedback, deleteFeedback, listFeedback, seedDefaultFeedback, toggleFeedbackLike } from './crud';

export { seedDefaultFeedback };

export const useFeedbackService = () => ({
    feedbackSrv: {
        listFeedback,
        createFeedback,
        toggleFeedbackLike,
        deleteFeedback,
    },
});
