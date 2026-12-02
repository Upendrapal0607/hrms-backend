import { compose } from 'radash';
import { useAuth, useCoreServices } from '../../../core';
import { binaryRes, Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { useFileService } from '../service';
import { DownloadFileArgs, FileServices } from '../types';

export const downloadFileHandler = async ({ services, args }: Props<DownloadFileArgs, FileServices>) => {
    const { doc, buffer } = await services.fileSrv.getFileBinary({ services, args } as Props<
        DownloadFileArgs,
        FileServices
    >);
    return binaryRes({
        buffer,
        contentType: doc.mimeType,
        filename: doc.originalName,
    });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useFileService() }),
        useLogging(),
        useAuth(),
        usePathParams((z) => ({ id: z.string().min(1) })),
        downloadFileHandler,
    ),
    config: {
        method: 'GET' as const,
        path: '/files/:id/download',
    },
};
