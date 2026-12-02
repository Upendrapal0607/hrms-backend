import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { Props, res } from '../../../lib/core';
import { useExpress, useJsonBody, useLogging, useServices } from '../../../lib/hooks';
import { isFullAdmin } from '../../user/auth';
import { LETTER_TYPES } from '../constants';
import { useLetterService } from '../service';
import { IssueLetterArgs, LetterServices } from '../types';

export const letterIssue = async ({ services, args }: Props<IssueLetterArgs, LetterServices>) => {
    const data = await services.letterSrv.issueLetter({ services, args } as Props<IssueLetterArgs, LetterServices>);
    return res(201, { data });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useLetterService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isFullAdmin] }),
        useJsonBody((z) => ({
            employeeId: z.string().min(1),
            type: z.enum(LETTER_TYPES),
            title: z.string().min(2).max(160),
            subject: z.string().min(2).max(200),
            bodyContent: z.string().min(10).max(20000),
            signatoryName: z.string().min(2).max(120),
            signatoryTitle: z.string().max(120).optional(),
            signatureDataUrl: z.string().nullable().optional(),
            signatureFileId: z.string().nullable().optional(),
            linkedRequestId: z.string().nullable().optional(),
        })),
        letterIssue,
    ),
    config: { method: 'POST' as const, path: '/letters' },
};
