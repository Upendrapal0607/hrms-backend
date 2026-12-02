"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useLetterService = void 0;
const crud_1 = require("./crud");
const useLetterService = () => ({
    letterSrv: {
        listLetters: crud_1.listLetters,
        getMyLettersData: crud_1.getMyLettersData,
        issueLetter: crud_1.issueLetter,
        generateLetterPdf: crud_1.generateLetterPdf,
        requestLetter: crud_1.requestLetter,
        listLetterRequests: crud_1.listLetterRequests,
        rejectLetterRequest: crud_1.rejectLetterRequest,
    },
});
exports.useLetterService = useLetterService;
//# sourceMappingURL=index.js.map