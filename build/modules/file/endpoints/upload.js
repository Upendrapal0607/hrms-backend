"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.uploadFileHandler = void 0;
const multer_1 = __importDefault(require("multer"));
const radash_1 = require("radash");
const config_1 = require("../../../core/config");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const uploadMiddleware = (req, resObj, next) => {
    const cfg = (0, config_1.getConfig)();
    const uploader = (0, multer_1.default)({
        storage: multer_1.default.memoryStorage(),
        limits: { fileSize: cfg.MAX_UPLOAD_SIZE_BYTES },
    }).single('file');
    uploader(req, resObj, (err) => {
        if (err) {
            const msg = err instanceof Error ? err.message : 'File upload failed';
            return next(new core_2.BadRequestError(msg, { cause: err, key: 'backend.file.upload-failed' }));
        }
        next();
    });
};
const uploadFileHandler = async (props) => {
    const data = await props.services.fileSrv.saveUploadedFile(props);
    return (0, core_2.res)(201, { data });
};
exports.uploadFileHandler = uploadFileHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useFileService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), exports.uploadFileHandler),
    config: {
        method: 'POST',
        path: '/files/upload',
        middlewares: [uploadMiddleware],
    },
};
//# sourceMappingURL=upload.js.map