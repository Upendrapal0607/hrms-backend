"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useDocumentService = exports.seedDefaultDocuments = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "seedDefaultDocuments", { enumerable: true, get: function () { return crud_1.seedDefaultDocuments; } });
const useDocumentService = () => ({
    documentSrv: {
        listDocuments: crud_1.listDocuments,
        createDocument: crud_1.createDocument,
        updateDocument: crud_1.updateDocument,
        acknowledgeDocument: crud_1.acknowledgeDocument,
        getAcknowledgements: crud_1.getAcknowledgements,
        deleteDocument: crud_1.deleteDocument,
    },
});
exports.useDocumentService = useDocumentService;
//# sourceMappingURL=index.js.map