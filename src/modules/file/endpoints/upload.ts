import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { compose } from 'radash';
import { getConfig } from '../../../core/config';
import { useAuth, useCoreServices } from '../../../core';
import { BadRequestError, Props, res } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { useFileService } from '../service';
import { FileBaseArgs, FileServices } from '../types';

const uploadMiddleware = (req: Request, resObj: Response, next: NextFunction) => {
    const cfg = getConfig();
    const uploader = multer({
        storage: multer.memoryStorage(),
        limits: { fileSize: cfg.MAX_UPLOAD_SIZE_BYTES },
    }).single('file');

    uploader(req, resObj, (err: unknown) => {
        if (err) {
            const msg = err instanceof Error ? err.message : 'File upload failed';
            return next(new BadRequestError(msg, { cause: err, key: 'backend.file.upload-failed' }));
        }
        next();
    });
};

export const uploadFileHandler = async (props: Props<FileBaseArgs, FileServices> & { request: { file?: unknown } }) => {
    const data = await props.services.fileSrv.saveUploadedFile(props);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useFileService() }),
        useLogging(),
        useAuth(),
        uploadFileHandler,
    ),
    config: {
        method: 'POST' as const,
        path: '/files/upload',
        middlewares: [uploadMiddleware],
    },
};
