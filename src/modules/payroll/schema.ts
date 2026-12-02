import { Schema } from 'mongoose';
import {
    EMP_COMP_COLLECTION,
    EMP_COMP_MODEL,
    PAYROLL_RUN_COLLECTION,
    PAYROLL_RUN_MODEL,
    TAX_DECL_COLLECTION,
    TAX_DECL_MODEL,
} from './constants';
import { EmployeeCompensationDocument, PayrollRunDocument, TaxDeclarationDocument } from './types';

const compSch = new Schema<EmployeeCompensationDocument>(
    {
        employeeId: { type: String, required: true, unique: true, index: true },
        employeeCode: { type: String, required: true },
        employeeName: { type: String, required: true },
        department: { type: String, default: '' },
        annualCtc: { type: Number, required: true },
        monthlyGross: { type: Number, required: true },
        taxRegimeId: { type: String, default: 'default' },
        effectiveFrom: { type: String, required: true },
        components: {
            type: [
                {
                    code: { type: String, required: true },
                    name: { type: String, required: true },
                    kind: { type: String, enum: ['EARNING', 'DEDUCTION'], required: true },
                    amount: { type: Number, required: true },
                },
            ],
            default: [],
        },
        updatedByName: { type: String, required: true },
    },
    { collection: EMP_COMP_COLLECTION, timestamps: true },
);

const runSch = new Schema<PayrollRunDocument>(
    {
        year: { type: Number, required: true, index: true },
        month: { type: Number, required: true, index: true },
        periodLabel: { type: String, required: true, unique: true },
        currency: { type: String, default: 'USD' },
        countryPack: { type: String, default: 'IN' },
        status: { type: String, enum: ['DRAFT', 'LOCKED', 'PAID'], default: 'DRAFT', index: true },
        attendanceLocked: { type: Boolean, default: false },
        totalGross: { type: Number, default: 0 },
        totalDeductions: { type: Number, default: 0 },
        totalNetPay: { type: Number, default: 0 },
        totalEmployerContrib: { type: Number, default: 0 },
        warnings: {
            type: [
                {
                    employeeId: { type: String, required: true },
                    employeeCode: { type: String, required: true },
                    employeeName: { type: String, required: true },
                    severity: { type: String, enum: ['WARN', 'ERROR'], required: true },
                    message: { type: String, required: true },
                },
            ],
            default: [],
        },
        items: {
            type: [
                {
                    employeeId: { type: String, required: true },
                    employeeCode: { type: String, required: true },
                    employeeName: { type: String, required: true },
                    department: { type: String, default: '' },
                    designation: { type: String, default: '' },
                    workingDays: { type: Number, required: true },
                    paidDays: { type: Number, required: true },
                    lopDays: { type: Number, default: 0 },
                    earnings: { type: [{ code: String, name: String, amount: Number }], default: [] },
                    deductions: { type: [{ code: String, name: String, amount: Number }], default: [] },
                    employerContribs: { type: [{ code: String, name: String, amount: Number }], default: [] },
                    oneOffAdjustments: {
                        type: [
                            {
                                title: { type: String, required: true },
                                kind: { type: String, enum: ['BONUS', 'DEDUCTION'], required: true },
                                amount: { type: Number, required: true },
                            },
                        ],
                        default: [],
                    },
                    reimbursementsAmount: { type: Number, default: 0 },
                    advanceDeduction: { type: Number, default: 0 },
                    tdsMonthly: { type: Number, default: 0 },
                    grossPay: { type: Number, default: 0 },
                    totalDeductions: { type: Number, default: 0 },
                    netPay: { type: Number, default: 0 },
                    prevMonthNetPay: { type: Number, default: null },
                    varianceAmount: { type: Number, default: 0 },
                    payslipReleased: { type: Boolean, default: false },
                },
            ],
            default: [],
        },
        createdByName: { type: String, required: true },
        lockedAt: { type: Date, default: null },
        paidAt: { type: Date, default: null },
    },
    { collection: PAYROLL_RUN_COLLECTION, timestamps: true },
);

const taxDeclSch = new Schema<TaxDeclarationDocument>(
    {
        employeeId: { type: String, required: true, index: true },
        employeeCode: { type: String, required: true },
        employeeName: { type: String, required: true },
        financialYear: { type: String, required: true },
        regimeId: { type: String, required: true },
        sections: {
            type: [
                {
                    code: { type: String, required: true },
                    label: { type: String, required: true },
                    declaredAmount: { type: Number, required: true },
                    approvedAmount: { type: Number, required: true },
                },
            ],
            default: [],
        },
        status: { type: String, enum: ['SUBMITTED', 'APPROVED'], default: 'SUBMITTED' },
    },
    { collection: TAX_DECL_COLLECTION, timestamps: true },
);

export const empCompSchema = { model: EMP_COMP_MODEL, schema: compSch };
export const payrollRunSchema = { model: PAYROLL_RUN_MODEL, schema: runSch };
export const taxDeclSchema = { model: TAX_DECL_MODEL, schema: taxDeclSch };
