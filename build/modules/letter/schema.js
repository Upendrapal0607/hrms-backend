"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.letterRequestSchema = exports.letterSchema = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = require("./constants");
const letterSch = new mongoose_1.Schema({
    letterNumber: { type: String, required: true, unique: true, trim: true },
    employeeId: { type: String, required: true, index: true },
    employeeCode: { type: String, required: true },
    employeeName: { type: String, required: true },
    department: { type: String, default: '' },
    designation: { type: String, default: '' },
    type: {
        type: String,
        enum: [
            'OFFER',
            'APPOINTMENT',
            'BONAFIDE',
            'EXPERIENCE',
            'RELIEVING',
            'INCREMENT',
            'ADDRESS_PROOF',
            'CUSTOM',
        ],
        default: 'BONAFIDE',
        index: true,
    },
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    bodyContent: { type: String, required: true },
    signatoryName: { type: String, required: true, trim: true },
    signatoryTitle: { type: String, default: 'Head of People & HR', trim: true },
    signatureDataUrl: { type: String, default: null },
    signatureFileId: { type: String, default: null },
    issuedAt: { type: Date, default: () => new Date() },
    issuedByUserId: { type: String, required: true },
    status: { type: String, enum: ['ISSUED', 'REVOKED'], default: 'ISSUED' },
}, { collection: constants_1.LETTER_COLLECTION, timestamps: true });
const letterRequestSch = new mongoose_1.Schema({
    employeeId: { type: String, required: true, index: true },
    employeeCode: { type: String, required: true },
    employeeName: { type: String, required: true },
    type: {
        type: String,
        enum: [
            'OFFER',
            'APPOINTMENT',
            'BONAFIDE',
            'EXPERIENCE',
            'RELIEVING',
            'INCREMENT',
            'ADDRESS_PROOF',
            'CUSTOM',
        ],
        default: 'BONAFIDE',
    },
    purpose: { type: String, required: true, trim: true },
    status: { type: String, enum: ['PENDING', 'ISSUED', 'REJECTED'], default: 'PENDING', index: true },
    linkedLetterId: { type: String, default: null },
    reviewNote: { type: String, default: null },
}, { collection: constants_1.LETTER_REQUEST_COLLECTION, timestamps: true });
exports.letterSchema = { model: constants_1.LETTER_MODEL, schema: letterSch };
exports.letterRequestSchema = { model: constants_1.LETTER_REQUEST_MODEL, schema: letterRequestSch };
//# sourceMappingURL=schema.js.map