import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';
import { PayrollSettingsData } from '../settings/types';

export interface CompLineItem {
    code: string;
    name: string;
    kind: 'EARNING' | 'DEDUCTION';
    amount: number;
}

export interface EmployeeCompensationDocument extends Document {
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    department: string;
    annualCtc: number;
    monthlyGross: number;
    taxRegimeId: string;
    effectiveFrom: string;
    components: CompLineItem[];
    updatedByName: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface PayrollRunItem {
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    department: string;
    designation: string;
    workingDays: number;
    paidDays: number;
    lopDays: number;
    earnings: { code: string; name: string; amount: number }[];
    deductions: { code: string; name: string; amount: number }[];
    employerContribs: { code: string; name: string; amount: number }[];
    oneOffAdjustments: { title: string; kind: 'BONUS' | 'DEDUCTION'; amount: number }[];
    reimbursementsAmount: number;
    advanceDeduction: number;
    tdsMonthly: number;
    grossPay: number;
    totalDeductions: number;
    netPay: number;
    prevMonthNetPay: number | null;
    varianceAmount: number;
    payslipReleased: boolean;
}

export interface PayrollWarning {
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    severity: 'WARN' | 'ERROR';
    message: string;
}

export interface PayrollRunDocument extends Document {
    year: number;
    month: number;
    periodLabel: string;
    currency: string;
    countryPack: string;
    status: 'DRAFT' | 'LOCKED' | 'PAID';
    attendanceLocked: boolean;
    totalGross: number;
    totalDeductions: number;
    totalNetPay: number;
    totalEmployerContrib: number;
    warnings: PayrollWarning[];
    items: PayrollRunItem[];
    createdByName: string;
    lockedAt: Date | null;
    paidAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface TaxDeclarationDocument extends Document {
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    financialYear: string;
    regimeId: string;
    sections: { code: string; label: string; declaredAmount: number; approvedAmount: number }[];
    status: 'SUBMITTED' | 'APPROVED';
    createdAt: Date;
    updatedAt: Date;
}

export interface PayrollBaseArgs {
    user: AuthContextUser;
}

export interface UpsertCompArgs extends PayrollBaseArgs {
    employeeId: string;
    annualCtc: number;
    taxRegimeId?: string;
    effectiveFrom?: string;
}

export interface CreateRunArgs extends PayrollBaseArgs {
    year: number;
    month: number;
}

export interface RunIdArgs extends PayrollBaseArgs {
    id: string;
}

export interface OneOffAdjustmentArgs extends PayrollBaseArgs {
    id: string;
    employeeId: string;
    title: string;
    kind: 'BONUS' | 'DEDUCTION';
    amount: number;
}

export interface PayslipPdfArgs extends PayrollBaseArgs {
    runId: string;
    employeeId: string;
}

export interface UpsertTaxDeclArgs extends PayrollBaseArgs {
    financialYear: string;
    regimeId: string;
    sections: { code: string; label: string; declaredAmount: number }[];
}

export interface CountryPackArgs extends PayrollBaseArgs {
    code: PayrollSettingsData['countryPack'];
}

export interface PayrollServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    payrollSrv: {
        getOverview: (p: Props<PayrollBaseArgs, PayrollServices>) => Promise<unknown>;
        listCompensations: (p: Props<PayrollBaseArgs, PayrollServices>) => Promise<EmployeeCompensationDocument[]>;
        upsertCompensation: (p: Props<UpsertCompArgs, PayrollServices>) => Promise<EmployeeCompensationDocument | null>;
        createOrRefreshRun: (p: Props<CreateRunArgs, PayrollServices>) => Promise<PayrollRunDocument>;
        listRuns: (p: Props<PayrollBaseArgs, PayrollServices>) => Promise<PayrollRunDocument[]>;
        getRunDetail: (p: Props<RunIdArgs, PayrollServices>) => Promise<PayrollRunDocument>;
        addOneOffAdjustment: (p: Props<OneOffAdjustmentArgs, PayrollServices>) => Promise<PayrollRunDocument | null>;
        lockRun: (p: Props<RunIdArgs, PayrollServices>) => Promise<PayrollRunDocument | null>;
        markRunPaid: (p: Props<RunIdArgs, PayrollServices>) => Promise<PayrollRunDocument | null>;
        exportBankCsv: (p: Props<RunIdArgs, PayrollServices>) => Promise<{ filename: string; buffer: Buffer }>;
        getMyPayslips: (p: Props<PayrollBaseArgs, PayrollServices>) => Promise<unknown>;
        generatePayslipPdf: (
            p: Props<PayslipPdfArgs, PayrollServices>,
        ) => Promise<{ filename: string; buffer: Buffer }>;
        getMyTaxDeclaration: (p: Props<PayrollBaseArgs, PayrollServices>) => Promise<unknown>;
        upsertMyTaxDeclaration: (
            p: Props<UpsertTaxDeclArgs, PayrollServices>,
        ) => Promise<TaxDeclarationDocument | null>;
        getCountryPackPreset: (p: Props<CountryPackArgs, PayrollServices>) => Promise<Partial<PayrollSettingsData>>;
    };
}
