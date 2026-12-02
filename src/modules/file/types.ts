import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export interface StoredFileDocument extends Document {
    storageKey: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    storageDriver: 'local' | 's3';
    uploadedByUserId: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface UploadedFilePayload {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
}

export interface FileBaseArgs {
    user: AuthContextUser;
}

export interface DownloadFileArgs extends FileBaseArgs {
    id: string;
}

export interface FileServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    fileSrv: {
        saveUploadedFile: (props: Props<FileBaseArgs, FileServices> & { request: { file?: unknown } }) => Promise<{
            id: string;
            originalName: string;
            mimeType: string;
            sizeBytes: number;
            downloadUrl: string;
        }>;
        getFileBinary: (props: Props<DownloadFileArgs, FileServices>) => Promise<{
            doc: StoredFileDocument;
            buffer: Buffer;
        }>;
    };
}
