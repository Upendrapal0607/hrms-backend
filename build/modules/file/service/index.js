"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useFileService = exports.saveUploadedFileRecord = exports.getStoredFileStreamInfo = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "getStoredFileStreamInfo", { enumerable: true, get: function () { return crud_1.getStoredFileStreamInfo; } });
Object.defineProperty(exports, "saveUploadedFileRecord", { enumerable: true, get: function () { return crud_1.saveUploadedFileRecord; } });
const useFileService = () => ({
    fileSrv: {
        saveUploadedFile: crud_1.saveUploadedFile,
        getFileBinary: crud_1.getFileBinary,
    },
});
exports.useFileService = useFileService;
//# sourceMappingURL=index.js.map