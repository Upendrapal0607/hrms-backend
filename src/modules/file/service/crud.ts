import { randomUUID } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { getConfig } from '../../../core/config';
import { getModel } from '../../../core/database';
import { BadRequestError, InternalServerError, NotFoundError, Props } from '../../../lib/core';
import { MODEL } from '../constants';
import { DownloadFileArgs, FileBaseArgs, FileServices, StoredFileDocument } from '../types';

export interface SaveFileInput {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
    uploadedByUserId?: string | null;
}

function getUploadRoot(): string {
    const cfg = getConfig();
    return path.resolve(process.cwd(), cfg.STORAGE_LOCAL_PATH);
}

export async function saveUploadedFileRecord(input: SaveFileInput): Promise<StoredFileDocument> {
    const uploadRoot = getUploadRoot();
    fs.mkdirSync(uploadRoot, { recursive: true });

    const ext = path.extname(input.originalName).replace(/[^a-zA-Z0-9.]/g, '') || '.bin';
    const storageKey = `${randomUUID()}${ext}`;
    const targetPath = path.join(uploadRoot, storageKey);

    await fs.promises.writeFile(targetPath, input.buffer);

    const StoredFileModel = getModel<StoredFileDocument>(MODEL);
    return StoredFileModel.create({
        storageKey,
        originalName: input.originalName,
        mimeType: input.mimeType,
        sizeBytes: input.buffer.byteLength,
        storageDriver: 'local',
        uploadedByUserId: input.uploadedByUserId ?? null,
    });
}

export async function getStoredFileStreamInfo(
    fileId: string,
): Promise<{ doc: StoredFileDocument; absolutePath: string }> {
    const StoredFileModel = getModel<StoredFileDocument>(MODEL);
    const doc = await StoredFileModel.findById(fileId).exec();
    if (!doc) {
        throw new NotFoundError('File not found', { cause: fileId, key: 'backend.file.not-found' });
    }
    const absolutePath = path.join(getUploadRoot(), doc.storageKey);
    if (!fs.existsSync(absolutePath)) {
        throw new NotFoundError('File binary missing from storage', {
            cause: absolutePath,
            key: 'backend.file.binary-missing',
        });
    }
    return { doc, absolutePath };
}

export const saveUploadedFile = async ({
    args,
    request,
}: Props<FileBaseArgs, FileServices> & { request: { file?: unknown } }) => {
    const file = request.file as { buffer: Buffer; originalname: string; mimetype: string } | undefined;
    if (!file) {
        throw new BadRequestError('No file provided in "file" field', {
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

export const getFileBinary = async ({ services, args }: Props<DownloadFileArgs, FileServices>) => {
    const [err, doc] = await services.db.findById<StoredFileDocument>(MODEL, args.id);
    if (err) {
        throw new InternalServerError('Failed to look up file metadata', {
            cause: err,
            key: 'backend.file.download.db-error',
        });
    }
    if (!doc) {
        throw new NotFoundError('File not found', {
            cause: args.id,
            key: 'backend.file.not-found',
        });
    }

    const uploadRoot = getUploadRoot();
    const absolutePath = path.join(uploadRoot, doc.storageKey);
    if (!fs.existsSync(absolutePath)) {
        throw new NotFoundError('File binary missing from storage', {
            cause: absolutePath,
            key: 'backend.file.binary-missing',
        });
    }

    const buffer = await fs.promises.readFile(absolutePath);
    return { doc, buffer };
};
