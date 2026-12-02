import { Schema } from 'mongoose';
import { COLLECTION, MODEL } from './constants';
import { CompanyDocumentItem } from './types';

const sch = new Schema<CompanyDocumentItem>(
    {
        title: { type: String, required: true, trim: true },
        category: {
            type: String,
            enum: ['POLICY', 'HANDBOOK', 'TEMPLATE', 'EMPLOYEE_DOC', 'COMPLIANCE'],
            default: 'POLICY',
            index: true,
        },
        description: { type: String, default: '', trim: true },
        content: { type: String, default: null },
        fileId: { type: String, default: null },
        fileName: { type: String, default: null },
        mimeType: { type: String, default: null },
        sizeBytes: { type: Number, default: null },
        targetRole: {
            type: String,
            enum: ['ALL', 'MANAGERS', 'HR_FINANCE', 'SPECIFIC_EMPLOYEE'],
            default: 'ALL',
            index: true,
        },
        targetEmployeeId: { type: String, default: null, index: true },
        requiresAcknowledgement: { type: Boolean, default: false },
        isPublished: { type: Boolean, default: true, index: true },
        version: { type: String, default: '1.0', trim: true },
        uploadedByUserId: { type: String, required: true },
        uploadedByName: { type: String, required: true, trim: true },
        acknowledgements: {
            type: [
                {
                    userId: { type: String, required: true },
                    employeeId: { type: String, default: null },
                    fullName: { type: String, required: true },
                    acknowledgedAt: { type: Date, required: true },
                },
            ],
            default: [],
        },
    },
    {
        collection: COLLECTION,
        timestamps: true,
    },
);

export default {
    model: MODEL,
    schema: sch,
};
