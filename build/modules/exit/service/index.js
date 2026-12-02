"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useExitService = void 0;
const crud_1 = require("./crud");
const useExitService = () => ({
    exitSrv: {
        submitResignation: crud_1.submitResignation,
        getMyExit: crud_1.getMyExit,
        listExits: crud_1.listExits,
        approveExit: crud_1.approveExit,
        toggleClearance: crud_1.toggleClearance,
        calculateAndSettle: crud_1.calculateAndSettle,
        generateSettlementPdf: crud_1.generateSettlementPdf,
    },
});
exports.useExitService = useExitService;
//# sourceMappingURL=index.js.map