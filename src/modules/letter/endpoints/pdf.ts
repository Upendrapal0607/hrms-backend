import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { binaryRes, Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { useLetterService } from '../service';
import { LetterIdArgs, LetterServices } from '../types';

export const letterPdf = async ({ services, args }: Props<LetterIdArgs, LetterServices>) => {
    const { filename, buffer } = await services.letterSrv.generateLetterPdf({ services, args } as Props<
        LetterIdArgs,
        LetterServices
    >);
    return binaryRes({
        buffer,
        filename,
        contentType: 'application/pdf',
    });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLetterService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        usePathParams((z) => ({ id: z.string().min(1) })),
        letterPdf,
    ),
    config: { method: 'GET' as const, path: '/letters/:id/pdf' },
};
