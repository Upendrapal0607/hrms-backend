import { Schema } from 'mongoose';
import { EXIT_COLLECTION, EXIT_MODEL } from './constants';
import { ExitCaseDocument } from './types';

const sch = new Schema<ExitCaseDocument>(
    {
        employeeId: { type: String, required: true, index: true },
        employeeCode: { type: String, required: true },
        employeeName: { type: String, required: true },
        department: { type: String, default: '' },
        designation: { type: String, default: '' },
        joiningDate: { type: String, default: '' },
        resignationDate: { type: String, required: true },
        lastWorkingDay: { type: String, required: true },
        reason: { type: String, required: true },
        exitType: {
            type: String,
            enum: ['RESIGNATION', 'TERMINATION', 'RETIREMENT', 'CONTRACT_END'],
            default: 'RESIGNATION',
        },
        status: {
            type: String,
            enum: ['SUBMITTED', 'APPROVED', 'CLEARANCE', 'SETTLED', 'WITHDRAWN'],
            default: 'SUBMITTED',
            index: true,
        },
        clearanceChecklist: {
            type: [
                {
                    department: { type: String, required: true },
                    item: { type: String, required: true },
                    cleared: { type: Boolean, default: false },
                    clearedBy: { type: String, default: null },
                    clearedAt: { type: Date, default: null },
                },
            ],
            default: [],
        },
        settlement: {
            type: {
                unpaidSalaryDays: { type: Number, required: true },
                salaryAmount: { type: Number, required: true },
                leaveEncashmentDays: { type: Number, required: true },
                leaveEncashmentAmount: { type: Number, required: true },
                bonusOrReimbursement: { type: Number, default: 0 },
                noticeShortfallRecovery: { type: Number, default: 0 },
                assetRecovery: { type: Number, default: 0 },
                netSettlementAmount: { type: Number, required: true },
                calculatedAt: { type: Date, required: true },
            },
            default: null,
        },
        settledAt: { type: Date, default: null },
    },
    { collection: EXIT_COLLECTION, timestamps: true },
);

export const exitCaseSchema = { model: EXIT_MODEL, schema: sch };
