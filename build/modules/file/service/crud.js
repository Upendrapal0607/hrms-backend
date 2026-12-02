"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getFileBinary = exports.saveUploadedFile = void 0;
exports.saveUploadedFileRecord = saveUploadedFileRecord;
exports.getStoredFileStreamInfo = getStoredFileStreamInfo;
const crypto_1 = require("crypto");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const config_1 = require("../../../core/config");
const database_1 = require("../../../core/database");
const core_1 = require("../../../lib/core");
const constants_1 = require("../constants");
function getUploadRoot() {
    const cfg = (0, config_1.getConfig)();
    return path.resolve(process.cwd(), cfg.STORAGE_LOCAL_PATH);
}
async function saveUploadedFileRecord(input) {
    const uploadRoot = getUploadRoot();
    fs.mkdirSync(uploadRoot, { recursive: true });
    const ext = path.extname(input.originalName).replace(/[^a-zA-Z0-9.]/g, '') || '.bin';
    const storageKey = `${(0, crypto_1.randomUUID)()}${ext}`;
    const targetPath = path.join(uploadRoot, storageKey);
    await fs.promises.writeFile(targetPath, input.buffer);
    const StoredFileModel = (0, database_1.getModel)(constants_1.MODEL);
    return StoredFileModel.create({
        storageKey,
        originalName: input.originalName,
        mimeType: input.mimeType,
        sizeBytes: input.buffer.byteLength,
        storageDriver: 'local',
        uploadedByUserId: input.uploadedByUserId ?? null,
    });
}
async function getStoredFileStreamInfo(fileId) {
    const StoredFileModel = (0, database_1.getModel)(constants_1.MODEL);
    const doc = await StoredFileModel.findById(fileId).exec();
    if (!doc) {
        throw new core_1.NotFoundError('File not found', { cause: fileId, key: 'backend.file.not-found' });
    }
    const absolutePath = path.join(getUploadRoot(), doc.storageKey);
    if (!fs.existsSync(absolutePath)) {
        throw new core_1.NotFoundError('File binary missing from storage', {
            cause: absolutePath,
            key: 'backend.file.binary-missing',
        });
    }
    return { doc, absolutePath };
}
const saveUploadedFile = async ({ args, request, }) => {
    const file = request.file;
    if (!file) {
        throw new core_1.BadRequestError('No file provided in "file" field', {
            cause: 'missing-file',
            key: 'backend.file.missing',
        });
    }
    const saved = await saveUploadedFileRecord({
        buffer: file.buffer,
        originalName: file.originalname,
        mimeType: file.mimetype,
        uploadedByUserId: args.user?.userId ?? null,
    });
    return {
        id: String(saved._id),
        originalName: saved.originalName,
        mimeType: saved.mimeType,
        sizeBytes: saved.sizeBytes,
        downloadUrl: `/api/v1/files/${String(saved._id)}/download`,
    };
};
exports.saveUploadedFile = saveUploadedFile;
const getFileBinary = async ({ services, args }) => {
    const [err, doc] = await services.db.findById(constants_1.MODEL, args.id);
    if (err) {
        throw new core_1.InternalServerError('Failed to look up file metadata', {
            cause: err,
            key: 'backend.file.download.db-error',
        });
    }
    if (!doc) {
        throw new core_1.NotFoundError('File not found', {
            cause: args.id,
            key: 'backend.file.not-found',
        });
    }
    const uploadRoot = getUploadRoot();
    const absolutePath = path.join(uploadRoot, doc.storageKey);
    if (!fs.existsSync(absolutePath)) {
        throw new core_1.NotFoundError('File binary missing from storage', {
            cause: absolutePath,
            key: 'backend.file.binary-missing',
        });
    }
    const buffer = await fs.promises.readFile(absolutePath);
    return { doc, buffer };
};
exports.getFileBinary = getFileBinary;
//# sourceMappingURL=crud.js.map