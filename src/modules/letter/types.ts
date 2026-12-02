import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export type LetterType =
    'OFFER' | 'APPOINTMENT' | 'BONAFIDE' | 'EXPERIENCE' | 'RELIEVING' | 'INCREMENT' | 'ADDRESS_PROOF' | 'CUSTOM';

export interface HrLetterDocument extends Document {
    letterNumber: string;
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    department: string;
    designation: string;
    type: LetterType;
    title: string;
    subject: string;
    bodyContent: string;
    signatoryName: string;
    signatoryTitle: string;
    signatureDataUrl: string | null;
    signatureFileId: string | null;
    issuedAt: Date;
    issuedByUserId: string;
    status: 'ISSUED' | 'REVOKED';
    createdAt: Date;
    updatedAt: Date;
}

export interface HrLetterRequestDocument extends Document {
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    type: LetterType;
    purpose: string;
    status: 'PENDING' | 'ISSUED' | 'REJECTED';
    linkedLetterId: string | null;
    reviewNote: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface LetterBaseArgs {
    user: AuthContextUser;
}

export interface ListLettersArgs extends LetterBaseArgs {
    type?: LetterType;
    search?: string;
}

export interface IssueLetterArgs extends LetterBaseArgs {
    employeeId: string;
    type: LetterType;
    title: string;
    subject: string;
    bodyContent: string;
    signatoryName: string;
    signatoryTitle?: string;
    signatureDataUrl?: string | null;
    signatureFileId?: string | null;
    linkedRequestId?: string | null;
}

export interface LetterIdArgs extends LetterBaseArgs {
    id: string;
}

export interface CreateLetterRequestArgs extends LetterBaseArgs {
    type: LetterType;
    purpose: string;
}

export interface ListLetterRequestsArgs extends LetterBaseArgs {
    status?: string;
}

export interface RejectLetterRequestArgs extends LetterBaseArgs {
    id: string;
    reviewNote?: string;
}

export interface LetterServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    letterSrv: {
        listLetters: (p: Props<ListLettersArgs, LetterServices>) => Promise<HrLetterDocument[]>;
        getMyLettersData: (p: Props<LetterBaseArgs, LetterServices>) => Promise<unknown>;
        issueLetter: (p: Props<IssueLetterArgs, LetterServices>) => Promise<HrLetterDocument>;
        generateLetterPdf: (p: Props<LetterIdArgs, LetterServices>) => Promise<{ filename: string; buffer: Buffer }>;
        requestLetter: (p: Props<CreateLetterRequestArgs, LetterServices>) => Promise<HrLetterRequestDocument>;
        listLetterRequests: (p: Props<ListLetterRequestsArgs, LetterServices>) => Promise<HrLetterRequestDocument[]>;
        rejectLetterRequest: (
            p: Props<RejectLetterRequestArgs, LetterServices>,
        ) => Promise<HrLetterRequestDocument | null>;
    };
}
