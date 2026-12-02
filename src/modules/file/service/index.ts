import { getFileBinary, getStoredFileStreamInfo, saveUploadedFile, saveUploadedFileRecord } from './crud';

export { getStoredFileStreamInfo, saveUploadedFileRecord };

export const useFileService = () => ({
    fileSrv: {
        saveUploadedFile,
        getFileBinary,
    },
});
