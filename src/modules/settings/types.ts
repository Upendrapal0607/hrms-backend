import { Document } from 'mongoose';

export interface IdDocumentTypeConfig {
    key: string;
    name: string;
    requiresBackSide: boolean;
}

export interface CompanySettingsData {
    companyName: string;
    logoFileId: string | null;
    country: string;
    currency: string;
    timezone: string;
    dateFormat: string;
    financialYearStartMonth: number;
    weekendDays: number[];
    idDocumentTypes: IdDocumentTypeConfig[];
}

export interface AttendancePolicyData {
    shiftStart: string;
    shiftEnd: string;
    graceMinutes: number;
    correctionWindowDays: number;
    timezone: string;
}

export interface LeaveSettingsData {
    leaveYearStartMonth: number;
    leaveYearLabel: string;
    isLocked: boolean;
}

export interface PayrollComponentConfig {
    code: string;
    name: string;
    kind: 'EARNING' | 'DEDUCTION';
    calcType: 'FIXED' | 'PERCENT' | 'FORMULA';
    formula: string;
    taxable: boolean;
    active: boolean;
}

export interface StatutoryContributionConfig {
    code: string;
    name: string;
    employeeFormula: string;
    employerFormula: string;
    active: boolean;
}

export interface TaxSlabConfig {
    from: number;
    to: number | null;
    ratePercent: number;
}

export interface TaxRegimeConfig {
    id: string;
    name: string;
    standardDeduction: number;
    slabs: TaxSlabConfig[];
}

export interface PayrollSettingsData {
    countryPack: 'IN' | 'US' | 'GB' | 'AE' | 'SA' | 'SG' | 'ES' | 'CUSTOM';
    packVersion: string;
    currency: string;
    paySchedule: 'MONTHLY';
    payDay: number;
    attendanceCutoffDay: number;
    fyStartMonth: number;
    prorationBasis: 'CALENDAR_DAYS' | 'WORKING_DAYS';
    dockPayForAbsences: boolean;
    taxMethod: 'INDIA_TDS' | 'US_PUB_15T' | 'UK_PAYE' | 'NONE';
    bankFileFormat: 'GENERIC_CSV';
    components: PayrollComponentConfig[];
    statutory: StatutoryContributionConfig[];
    taxRegimes: TaxRegimeConfig[];
}

export interface ExpenseCategoryConfig {
    id: string;
    name: string;
    categoryType: string;
    monthlyLimit: number | null;
    receiptRequiredAbove: number | null;
}

export interface ExpenseSettingsData {
    payoutMode: 'MANUAL' | 'PAYROLL';
    allowAdvances: boolean;
    currency: string;
    categories: ExpenseCategoryConfig[];
}

export interface AssetTypeConfig {
    id: string;
    name: string;
    prefix: string;
    isActive: boolean;
    customFields: Array<{ key: string; label: string; type: 'text' | 'number' | 'date'; required: boolean }>;
}

export interface LetterSettingsData {
    companyName: string;
    address: string;
    footerText: string;
    signatoryName: string;
    signatoryTitle: string;
    signatureFileId: string | null;
    signatureDataUrl: string | null;
}

export interface ExitSettingsData {
    defaultNoticePeriodDays: number;
    graceDaysAfterExit: number;
    dailyRateBasis: 'DIVIDE_30' | 'WORKING_DAYS';
    payOutLeaveBalance: boolean;
    leaveTypesPaidOut: string[];
    encashmentPayBase: string;
    maxDaysPaidOut: number | null;
    exitReasons: string[];
}

export interface HiringSettingsData {
    defaultStages: string[];
    rejectionReasons: string[];
}

export interface PerformanceSettingsData {
    ratingScaleLabels: Record<string, string>;
    incrementMatrix: Record<string, number>;
    competencies: string[];
    includeGoalsSection: boolean;
    reviewQuestions: Array<{ id: string; section: string; prompt: string; type: 'RATING' | 'TEXT' }>;
}

export interface CompanySettingsDocument extends Document {
    singletonKey: string;
    company: CompanySettingsData;
    attendance: AttendancePolicyData;
    leave: LeaveSettingsData;
    payroll: PayrollSettingsData;
    expenses: ExpenseSettingsData;
    assets: AssetTypeConfig[];
    letters: LetterSettingsData;
    exit: ExitSettingsData;
    hiring: HiringSettingsData;
    performance: PerformanceSettingsData;
    createdAt: Date;
    updatedAt: Date;
}

export interface ListItemDocument extends Document {
    name: string;
    isStandard: boolean;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface SettingsBaseArgs {
    user: import('../../core/hooks').AuthContextUser;
}

export interface UpdateSectionArgs extends SettingsBaseArgs {
    section: string;
    payload?: unknown;
}

export interface CreateListItemArgs extends SettingsBaseArgs {
    name: string;
}

export interface DeleteListItemArgs extends SettingsBaseArgs {
    id: string;
}

export interface SettingsServices {
    db: import('../../core/database/client').MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    settingsSrv: {
        getSettings: () => Promise<CompanySettingsDocument>;
        getPublicMeta: () => Promise<{
            companyName: string;
            currency: string;
            timezone: string;
            dateFormat: string;
            weekendDays: number[];
            attendance: AttendancePolicyData;
        }>;
        updateSection: (
            props: import('../../lib/core').Props<UpdateSectionArgs, SettingsServices> & {
                request: { body: unknown };
            },
        ) => Promise<CompanySettingsDocument>;
        listDepartments: () => Promise<ListItemDocument[]>;
        createDepartment: (
            props: import('../../lib/core').Props<CreateListItemArgs, SettingsServices>,
        ) => Promise<ListItemDocument>;
        deleteDepartment: (
            props: import('../../lib/core').Props<DeleteListItemArgs, SettingsServices>,
        ) => Promise<{ deleted: boolean }>;
        listDesignations: () => Promise<ListItemDocument[]>;
        createDesignation: (
            props: import('../../lib/core').Props<CreateListItemArgs, SettingsServices>,
        ) => Promise<ListItemDocument>;
        deleteDesignation: (
            props: import('../../lib/core').Props<DeleteListItemArgs, SettingsServices>,
        ) => Promise<{ deleted: boolean }>;
    };
}
