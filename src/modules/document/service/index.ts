import {
    acknowledgeDocument,
    createDocument,
    deleteDocument,
    getAcknowledgements,
    listDocuments,
    seedDefaultDocuments,
    updateDocument,
} from './crud';

export { seedDefaultDocuments };

export const useDocumentService = () => ({
    documentSrv: {
        listDocuments,
        createDocument,
        updateDocument,
        acknowledgeDocument,
        getAcknowledgements,
        deleteDocument,
    },
});
