import {
    addInterview,
    applyPublic,
    createOpening,
    createReferral,
    listCandidates,
    listOpenings,
    listPublicOpenings,
    moveStage,
    seedDefaultHiring,
    updateOpening,
} from './crud';

export { seedDefaultHiring };

export const useHiringService = () => ({
    hiringSrv: {
        listPublicOpenings,
        applyPublic,
        listOpenings,
        createOpening,
        updateOpening,
        listCandidates,
        moveStage,
        addInterview,
        createReferral,
    },
});
