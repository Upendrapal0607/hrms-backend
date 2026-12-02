import * as fs from 'fs';
import { FULL_ADMIN_ROLES } from '../../../core/constants/roles';
import { ForbiddenError, InternalServerError, NotFoundError, Props } from '../../../lib/core';
import { buildPdfBuffer } from '../../../utils/pdfHelper';
import { recordAudit } from '../../audit/service';
import { MODEL as EMP_MODEL } from '../../employee/constants';
import { EmployeeDocument } from '../../employee/types';
import { getStoredFileStreamInfo } from '../../file/service';
import { getSettings } from '../../settings/service';
import { LETTER_MODEL, LETTER_REQUEST_MODEL } from '../constants';
import {
    CreateLetterRequestArgs,
    HrLetterDocument,
    HrLetterRequestDocument,
    IssueLetterArgs,
    LetterBaseArgs,
    LetterIdArgs,
    LetterServices,
    ListLetterRequestsArgs,
    ListLettersArgs,
    RejectLetterRequestArgs,
} from '../types';

async function generateNextLetterNumber(services: LetterServices): Promise<string> {
    const year = new Date().getFullYear();
    const [, total] = await services.db.count(LETTER_MODEL);
    let seq = total + 1;
    while (seq < total + 500) {
        const num = `LTR-${year}-${String(seq).padStart(4, '0')}`;
        const [, existing] = await services.db.findOne<HrLetterDocument>(LETTER_MODEL, { letterNumber: num });
        if (!existing) {
            return num;
        }
        seq += 1;
    }
    return `LTR-${year}-${Date.now()}`;
}

export const listLetters = async ({ services, args }: Props<ListLettersArgs, LetterServices>) => {
    const filter: Record<string, unknown> = {};
    if (args.type) {
        filter.type = args.type;
    }
    if (args.search?.trim()) {
        const rx = new RegExp(args.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ letterNumber: rx }, { employeeName: rx }, { title: rx }, { employeeCode: rx }];
    }
    const [err, items] = await services.db.findMany<HrLetterDocument>(LETTER_MODEL, filter, {
        sort: { issuedAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new InternalServerError('Failed to list letters', { cause: err, key: 'backend.letter.list' });
    }
    return items;
};

export const getMyLettersData = async ({ services, args }: Props<LetterBaseArgs, LetterServices>) => {
    const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [[, letters], [, requests]] = await Promise.all([
        services.db.findMany<HrLetterDocument>(
            LETTER_MODEL,
            { employeeId: String(emp._id), status: 'ISSUED' },
            { sort: { issuedAt: -1 }, limit: 100 },
        ),
        services.db.findMany<HrLetterRequestDocument>(
            LETTER_REQUEST_MODEL,
            { employeeId: String(emp._id) },
            { sort: { createdAt: -1 }, limit: 100 },
        ),
    ]);
    return { letters, requests };
};

export const issueLetter = async ({ services, args }: Props<IssueLetterArgs, LetterServices>) => {
    const [, emp] = await services.db.findById<EmployeeDocument>(EMP_MODEL, args.employeeId);
    if (!emp) {
        throw new NotFoundError('Employee not found', { key: 'err.employee.not-found' });
    }

    const letterNumber = await generateNextLetterNumber(services);
    const [err, doc] = await services.db.insertOne<HrLetterDocument>(LETTER_MODEL, {
        letterNumber,
        employeeId: String(emp._id),
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        department: emp.department,
        designation: emp.designation,
        type: args.type,
        title: args.title.trim(),
        subject: args.subject.trim(),
        bodyContent: args.bodyContent.trim(),
        signatoryName: args.signatoryName.trim(),
        signatoryTitle: args.signatoryTitle?.trim() || 'Head of People & HR',
        signatureDataUrl: args.signatureDataUrl || null,
        signatureFileId: args.signatureFileId || null,
        issuedByUserId: args.user.userId,
        issuedAt: new Date(),
        status: 'ISSUED',
    });

    if (err || !doc) {
        throw new InternalServerError('Failed to issue HR letter', { cause: err, key: 'backend.letter.issue' });
    }

    if (args.linkedRequestId) {
        await services.db.updateOne(
            LETTER_REQUEST_MODEL,
            { _id: args.linkedRequestId },
            { $set: { status: 'ISSUED', linkedLetterId: String(doc._id) } },
        );
    }

    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'letters',
        action: 'letter.issue',
        targetType: 'hr_letter',
        targetId: String(doc._id),
        summary: `Issued ${doc.letterNumber} (${doc.type}) to ${emp.fullName}`,
    });

    return doc;
};

export const generateLetterPdf = async ({ services, args }: Props<LetterIdArgs, LetterServices>) => {
    const [, letter] = await services.db.findById<HrLetterDocument>(LETTER_MODEL, args.id);
    if (!letter) {
        throw new NotFoundError('Letter not found', { key: 'err.letter.not-found' });
    }

    const isAdmin = FULL_ADMIN_ROLES.includes(args.user.loginRole);
    if (!isAdmin) {
        const [, myEmp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
        if (!myEmp || String(myEmp._id) !== letter.employeeId) {
            throw new ForbiddenError('You can only download letters issued to you', { key: 'err.letter.forbidden' });
        }
    }

    const settings = await getSettings();
    const companyName = settings.company?.companyName || 'WorkDoo HRMS Inc.';
    const companyCountry = settings.company?.country || '';

    let sigImageBuffer: Buffer | null = null;
    if (letter.signatureDataUrl && letter.signatureDataUrl.startsWith('data:image/')) {
        const base64 = letter.signatureDataUrl.split(',')[1];
        if (base64) {
            sigImageBuffer = Buffer.from(base64, 'base64');
        }
    } else if (letter.signatureFileId) {
        try {
            const fileInfo = await getStoredFileStreamInfo(letter.signatureFileId);
            sigImageBuffer = await fs.promises.readFile(fileInfo.absolutePath);
        } catch {
            sigImageBuffer = null;
        }
    }

    const buffer = await buildPdfBuffer((pdf) => {
        pdf.fontSize(18).font('Helvetica-Bold').fillColor('#1e293b').text(companyName);
        if (companyCountry) {
            pdf.fontSize(9).font('Helvetica').fillColor('#64748b').text(companyCountry);
        }
        pdf.moveDown(0.5);
        pdf.moveTo(50, pdf.y).lineTo(545, pdf.y).strokeColor('#cbd5e1').stroke();
        pdf.moveDown(1);

        pdf.fontSize(10).font('Helvetica-Bold').fillColor('#0f172a').text(`Ref: ${letter.letterNumber}`, {
            continued: true,
        });
        pdf.font('Helvetica').text(
            `Date: ${new Date(letter.issuedAt).toLocaleDateString('en-US', { dateStyle: 'long' })}`,
            { align: 'right' },
        );
        pdf.moveDown(1.2);

        pdf.fontSize(10).font('Helvetica-Bold').text(letter.employeeName);
        pdf.font('Helvetica').text(`Employee ID: ${letter.employeeCode}`);
        if (letter.designation || letter.department) {
            pdf.text(`${letter.designation}${letter.department ? ` · ${letter.department}` : ''}`);
        }
        pdf.moveDown(1.2);

        pdf.fontSize(12).font('Helvetica-Bold').fillColor('#1e1b4b').text(`Subject: ${letter.subject}`);
        pdf.moveDown(1);

        pdf.fontSize(10.5).font('Helvetica').fillColor('#1e293b').text(letter.bodyContent, {
            align: 'left',
            lineGap: 4,
        });
        pdf.moveDown(2.5);

        pdf.fontSize(10).font('Helvetica').text('Sincerely,');
        pdf.moveDown(0.6);

        if (sigImageBuffer) {
            try {
                pdf.image(sigImageBuffer, pdf.x, pdf.y, { fit: [130, 48] });
                pdf.moveDown(3);
            } catch {
                pdf.moveDown(1.5);
            }
        } else {
            pdf.moveDown(1.5);
        }

        pdf.fontSize(10.5).font('Helvetica-Bold').text(letter.signatoryName);
        pdf.fontSize(9.5).font('Helvetica').fillColor('#475569').text(letter.signatoryTitle);
        pdf.text(companyName);
    });

    return { filename: `${letter.letterNumber}-${letter.employeeCode}.pdf`, buffer };
};

export const requestLetter = async ({ services, args }: Props<CreateLetterRequestArgs, LetterServices>) => {
    const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [err, doc] = await services.db.insertOne<HrLetterRequestDocument>(LETTER_REQUEST_MODEL, {
        employeeId: String(emp._id),
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        type: args.type,
        purpose: args.purpose.trim(),
        status: 'PENDING',
    });
    if (err || !doc) {
        throw new InternalServerError('Failed to submit letter request', { cause: err, key: 'backend.letter.request' });
    }
    return doc;
};

export const listLetterRequests = async ({ services, args }: Props<ListLetterRequestsArgs, LetterServices>) => {
    const filter = args.status ? { status: args.status } : {};
    const [err, items] = await services.db.findMany<HrLetterRequestDocument>(LETTER_REQUEST_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new InternalServerError('Failed to list letter requests', { cause: err, key: 'backend.letter.requests' });
    }
    return items;
};

export const rejectLetterRequest = async ({ services, args }: Props<RejectLetterRequestArgs, LetterServices>) => {
    const [, existing] = await services.db.findById<HrLetterRequestDocument>(LETTER_REQUEST_MODEL, args.id);
    if (!existing) {
        throw new NotFoundError('Letter request not found', { key: 'err.letter-request.not-found' });
    }
    await services.db.updateOne(
        LETTER_REQUEST_MODEL,
        { _id: args.id },
        { $set: { status: 'REJECTED', reviewNote: args.reviewNote || null } },
    );
    const [, updated] = await services.db.findById<HrLetterRequestDocument>(LETTER_REQUEST_MODEL, args.id);

    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'letters',
        action: 'letter.request.reject',
        targetType: 'hr_letter_request',
        targetId: args.id,
        summary: `Rejected ${existing.employeeName}'s ${existing.type} letter request`,
    });
    return updated;
};
