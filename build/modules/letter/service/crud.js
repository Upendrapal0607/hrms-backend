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
exports.rejectLetterRequest = exports.listLetterRequests = exports.requestLetter = exports.generateLetterPdf = exports.issueLetter = exports.getMyLettersData = exports.listLetters = void 0;
const fs = __importStar(require("fs"));
const roles_1 = require("../../../core/constants/roles");
const core_1 = require("../../../lib/core");
const pdfHelper_1 = require("../../../utils/pdfHelper");
const service_1 = require("../../audit/service");
const constants_1 = require("../../employee/constants");
const service_2 = require("../../file/service");
const service_3 = require("../../settings/service");
const constants_2 = require("../constants");
async function generateNextLetterNumber(services) {
    const year = new Date().getFullYear();
    const [, total] = await services.db.count(constants_2.LETTER_MODEL);
    let seq = total + 1;
    while (seq < total + 500) {
        const num = `LTR-${year}-${String(seq).padStart(4, '0')}`;
        const [, existing] = await services.db.findOne(constants_2.LETTER_MODEL, { letterNumber: num });
        if (!existing) {
            return num;
        }
        seq += 1;
    }
    return `LTR-${year}-${Date.now()}`;
}
const listLetters = async ({ services, args }) => {
    const filter = {};
    if (args.type) {
        filter.type = args.type;
    }
    if (args.search?.trim()) {
        const rx = new RegExp(args.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ letterNumber: rx }, { employeeName: rx }, { title: rx }, { employeeCode: rx }];
    }
    const [err, items] = await services.db.findMany(constants_2.LETTER_MODEL, filter, {
        sort: { issuedAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new core_1.InternalServerError('Failed to list letters', { cause: err, key: 'backend.letter.list' });
    }
    return items;
};
exports.listLetters = listLetters;
const getMyLettersData = async ({ services, args }) => {
    const [, emp] = await services.db.findOne(constants_1.MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new core_1.NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [[, letters], [, requests]] = await Promise.all([
        services.db.findMany(constants_2.LETTER_MODEL, { employeeId: String(emp._id), status: 'ISSUED' }, { sort: { issuedAt: -1 }, limit: 100 }),
        services.db.findMany(constants_2.LETTER_REQUEST_MODEL, { employeeId: String(emp._id) }, { sort: { createdAt: -1 }, limit: 100 }),
    ]);
    return { letters, requests };
};
exports.getMyLettersData = getMyLettersData;
const issueLetter = async ({ services, args }) => {
    const [, emp] = await services.db.findById(constants_1.MODEL, args.employeeId);
    if (!emp) {
        throw new core_1.NotFoundError('Employee not found', { key: 'err.employee.not-found' });
    }
    const letterNumber = await generateNextLetterNumber(services);
    const [err, doc] = await services.db.insertOne(constants_2.LETTER_MODEL, {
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
        throw new core_1.InternalServerError('Failed to issue HR letter', { cause: err, key: 'backend.letter.issue' });
    }
    if (args.linkedRequestId) {
        await services.db.updateOne(constants_2.LETTER_REQUEST_MODEL, { _id: args.linkedRequestId }, { $set: { status: 'ISSUED', linkedLetterId: String(doc._id) } });
    }
    await (0, service_1.recordAudit)({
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
exports.issueLetter = issueLetter;
const generateLetterPdf = async ({ services, args }) => {
    const [, letter] = await services.db.findById(constants_2.LETTER_MODEL, args.id);
    if (!letter) {
        throw new core_1.NotFoundError('Letter not found', { key: 'err.letter.not-found' });
    }
    const isAdmin = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    if (!isAdmin) {
        const [, myEmp] = await services.db.findOne(constants_1.MODEL, { userId: args.user.userId });
        if (!myEmp || String(myEmp._id) !== letter.employeeId) {
            throw new core_1.ForbiddenError('You can only download letters issued to you', { key: 'err.letter.forbidden' });
        }
    }
    const settings = await (0, service_3.getSettings)();
    const companyName = settings.company?.companyName || 'WorkDoo HRMS Inc.';
    const companyCountry = settings.company?.country || '';
    let sigImageBuffer = null;
    if (letter.signatureDataUrl && letter.signatureDataUrl.startsWith('data:image/')) {
        const base64 = letter.signatureDataUrl.split(',')[1];
        if (base64) {
            sigImageBuffer = Buffer.from(base64, 'base64');
        }
    }
    else if (letter.signatureFileId) {
        try {
            const fileInfo = await (0, service_2.getStoredFileStreamInfo)(letter.signatureFileId);
            sigImageBuffer = await fs.promises.readFile(fileInfo.absolutePath);
        }
        catch {
            sigImageBuffer = null;
        }
    }
    const buffer = await (0, pdfHelper_1.buildPdfBuffer)((pdf) => {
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
        pdf.font('Helvetica').text(`Date: ${new Date(letter.issuedAt).toLocaleDateString('en-US', { dateStyle: 'long' })}`, { align: 'right' });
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
            }
            catch {
                pdf.moveDown(1.5);
            }
        }
        else {
            pdf.moveDown(1.5);
        }
        pdf.fontSize(10.5).font('Helvetica-Bold').text(letter.signatoryName);
        pdf.fontSize(9.5).font('Helvetica').fillColor('#475569').text(letter.signatoryTitle);
        pdf.text(companyName);
    });
    return { filename: `${letter.letterNumber}-${letter.employeeCode}.pdf`, buffer };
};
exports.generateLetterPdf = generateLetterPdf;
const requestLetter = async ({ services, args }) => {
    const [, emp] = await services.db.findOne(constants_1.MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new core_1.NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [err, doc] = await services.db.insertOne(constants_2.LETTER_REQUEST_MODEL, {
        employeeId: String(emp._id),
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        type: args.type,
        purpose: args.purpose.trim(),
        status: 'PENDING',
    });
    if (err || !doc) {
        throw new core_1.InternalServerError('Failed to submit letter request', { cause: err, key: 'backend.letter.request' });
    }
    return doc;
};
exports.requestLetter = requestLetter;
const listLetterRequests = async ({ services, args }) => {
    const filter = args.status ? { status: args.status } : {};
    const [err, items] = await services.db.findMany(constants_2.LETTER_REQUEST_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new core_1.InternalServerError('Failed to list letter requests', { cause: err, key: 'backend.letter.requests' });
    }
    return items;
};
exports.listLetterRequests = listLetterRequests;
const rejectLetterRequest = async ({ services, args }) => {
    const [, existing] = await services.db.findById(constants_2.LETTER_REQUEST_MODEL, args.id);
    if (!existing) {
        throw new core_1.NotFoundError('Letter request not found', { key: 'err.letter-request.not-found' });
    }
    await services.db.updateOne(constants_2.LETTER_REQUEST_MODEL, { _id: args.id }, { $set: { status: 'REJECTED', reviewNote: args.reviewNote || null } });
    const [, updated] = await services.db.findById(constants_2.LETTER_REQUEST_MODEL, args.id);
    await (0, service_1.recordAudit)({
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
exports.rejectLetterRequest = rejectLetterRequest;
//# sourceMappingURL=crud.js.map