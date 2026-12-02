"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.salaryAdvanceSchema = exports.expenseClaimSchema = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = require("./constants");
const claimSch = new mongoose_1.Schema({
    claimNumber: { type: String, required: true, unique: true },
    employeeId: { type: String, required: true, index: true },
    employeeCode: { type: String, required: true },
    employeeName: { type: String, required: true },
    department: { type: String, default: '' },
    title: { type: String, required: true, trim: true },
    currency: { type: String, default: 'USD' },
    bills: {
        type: [
            {
                billDate: { type: String, required: true },
                category: {
                    type: String,
                    enum: ['TRAVEL', 'MEALS', 'LODGING', 'EQUIPMENT', 'SOFTWARE', 'TRAINING', 'OTHER'],
                    default: 'OTHER',
                },
                description: { type: String, required: true },
                amount: { type: Number, required: true },
                receiptFileId: { type: String, default: null },
            },
        ],
        default: [],
    },
    totalAmount: { type: Number, required: true },
    status: {
        type: String,
        enum: ['SUBMITTED', 'MANAGER_APPROVED', 'FINANCE_APPROVED', 'PAID', 'REJECTED'],
        default: 'SUBMITTED',
        index: true,
    },
    managerReviewedBy: { type: String, default: null },
    managerReviewedAt: { type: Date, default: null },
    financeReviewedBy: { type: String, default: null },
    financeReviewedAt: { type: Date, default: null },
    paymentReference: { type: String, default: null },
    paidAt: { type: Date, default: null },
    rejectionReason: { type: String, default: null },
}, { collection: constants_1.EXPENSE_CLAIM_COLLECTION, timestamps: true });
const advanceSch = new mongoose_1.Schema({
    employeeId: { type: String, required: true, index: true },
    employeeCode: { type: String, required: true },
    employeeName: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    reason: { type: String, required: true, trim: true },
    repaymentMonths: { type: Number, default: 3 },
    monthlyInstallment: { type: Number, required: true },
    remainingBalance: { type: Number, required: true },
    status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'DISBURSED', 'SETTLED', 'REJECTED'],
        default: 'PENDING',
        index: true,
    },
    reviewedByName: { type: String, default: null },
    reviewNote: { type: String, default: null },
    disbursedAt: { type: Date, default: null },
}, { collection: constants_1.SALARY_ADVANCE_COLLECTION, timestamps: true });
exports.expenseClaimSchema = { model: constants_1.EXPENSE_CLAIM_MODEL, schema: claimSch };
exports.salaryAdvanceSchema = { model: constants_1.SALARY_ADVANCE_MODEL, schema: advanceSch };
//# sourceMappingURL=schema.js.map