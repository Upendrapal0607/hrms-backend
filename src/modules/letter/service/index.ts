import {
    generateLetterPdf,
    getMyLettersData,
    issueLetter,
    listLetterRequests,
    listLetters,
    rejectLetterRequest,
    requestLetter,
} from './crud';

export const useLetterService = () => ({
    letterSrv: {
        listLetters,
        getMyLettersData,
        issueLetter,
        generateLetterPdf,
        requestLetter,
        listLetterRequests,
        rejectLetterRequest,
    },
});
