"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useHiringService = exports.seedDefaultHiring = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "seedDefaultHiring", { enumerable: true, get: function () { return crud_1.seedDefaultHiring; } });
const useHiringService = () => ({
    hiringSrv: {
        listPublicOpenings: crud_1.listPublicOpenings,
        applyPublic: crud_1.applyPublic,
        listOpenings: crud_1.listOpenings,
        createOpening: crud_1.createOpening,
        updateOpening: crud_1.updateOpening,
        listCandidates: crud_1.listCandidates,
        moveStage: crud_1.moveStage,
        addInterview: crud_1.addInterview,
        createReferral: crud_1.createReferral,
    },
});
exports.useHiringService = useHiringService;
//# sourceMappingURL=index.js.map