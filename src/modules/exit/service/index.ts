import {
    approveExit,
    calculateAndSettle,
    generateSettlementPdf,
    getMyExit,
    listExits,
    submitResignation,
    toggleClearance,
} from './crud';

export const useExitService = () => ({
    exitSrv: {
        submitResignation,
        getMyExit,
        listExits,
        approveExit,
        toggleClearance,
        calculateAndSettle,
        generateSettlementPdf,
    },
});
