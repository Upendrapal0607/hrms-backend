import { getModel } from '../../../core/database';
import { BadRequestError, ConflictError, NotFoundError, Props } from '../../../lib/core';
import { recordAudit } from '../../audit/service';
import {
    DEPARTMENT_MODEL,
    DESIGNATION_MODEL,
    SETTINGS_MODEL,
    SETTINGS_SECTIONS,
    STANDARD_DEPARTMENTS,
    STANDARD_DESIGNATIONS,
} from '../constants';
import {
    CompanySettingsDocument,
    CreateListItemArgs,
    DeleteListItemArgs,
    ListItemDocument,
    SettingsServices,
    UpdateSectionArgs,
} from '../types';

export function buildDefaultSettings(): Record<string, unknown> {
    return {
        singletonKey: 'default',
        company: {
            companyName: 'WorkDoo Demo Account',
            logoFileId: null,
            country: 'India',
            currency: 'INR',
            timezone: 'Asia/Kolkata',
            dateFormat: 'DD/MM/YYYY',
            financialYearStartMonth: 4,
            weekendDays: [0, 6],
            idDocumentTypes: [
                { key: 'aadhaar', name: 'Aadhaar', requiresBackSide: true },
                { key: 'pan', name: 'PAN Card', requiresBackSide: false },
                { key: 'passport', name: 'Passport', requiresBackSide: true },
            ],
        },
        attendance: {
            shiftStart: '10:30',
            shiftEnd: '19:00',
            graceMinutes: 15,
            correctionWindowDays: 30,
            timezone: 'Asia/Kolkata',
        },
        leave: {
            leaveYearStartMonth: 1,
            leaveYearLabel: 'January to December (2026)',
            isLocked: true,
        },
        payroll: {
            countryPack: 'IN',
            packVersion: '2026.1',
            currency: 'INR',
            paySchedule: 'MONTHLY',
            payDay: 28,
            attendanceCutoffDay: 25,
            fyStartMonth: 4,
            prorationBasis: 'CALENDAR_DAYS',
            dockPayForAbsences: true,
            taxMethod: 'INDIA_TDS',
            bankFileFormat: 'GENERIC_CSV',
            components: [
                {
                    code: 'BASIC',
                    name: 'Basic Pay',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'round(GROSS * 0.50)',
                    taxable: true,
                    active: true,
                },
                {
                    code: 'HRA',
                    name: 'House Rent Allowance',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'round(BASIC * 0.40)',
                    taxable: true,
                    active: true,
                },
                {
                    code: 'SPECIAL',
                    name: 'Special Allowance',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'max(0, GROSS - BASIC - HRA)',
                    taxable: true,
                    active: true,
                },
                {
                    code: 'PT',
                    name: 'Professional Tax',
                    kind: 'DEDUCTION',
                    calcType: 'FORMULA',
                    formula: 'if(GROSS > 15000, 200, 0)',
                    taxable: false,
                    active: true,
                },
            ],
            statutory: [
                {
                    code: 'EPF',
                    name: 'Employees Provident Fund',
                    employeeFormula: 'round(min(BASIC, 15000) * 0.12)',
                    employerFormula: 'round(min(BASIC, 15000) * 0.12)',
                    active: true,
                },
                {
                    code: 'ESIC',
                    name: 'Employee State Insurance',
                    employeeFormula: 'if(GROSS <= 21000, round(GROSS * 0.0075), 0)',
                    employerFormula: 'if(GROSS <= 21000, round(GROSS * 0.0325), 0)',
                    active: true,
                },
            ],
            taxRegimes: [
                {
                    id: 'new_regime',
                    name: 'New Tax Regime (FY 2026-27)',
                    standardDeduction: 75000,
                    slabs: [
                        { from: 0, to: 400000, ratePercent: 0 },
                        { from: 400001, to: 800000, ratePercent: 5 },
                        { from: 800001, to: 1200000, ratePercent: 10 },
                        { from: 1200001, to: 1600000, ratePercent: 15 },
                        { from: 1600001, to: 2000000, ratePercent: 20 },
                        { from: 2000001, to: 2400000, ratePercent: 25 },
                        { from: 2400001, to: null, ratePercent: 30 },
                    ],
                },
                {
                    id: 'old_regime',
                    name: 'Old Tax Regime',
                    standardDeduction: 50000,
                    slabs: [
                        { from: 0, to: 250000, ratePercent: 0 },
                        { from: 250001, to: 500000, ratePercent: 5 },
                        { from: 500001, to: 1000000, ratePercent: 20 },
                        { from: 1000001, to: null, ratePercent: 30 },
                    ],
                },
            ],
        },
        expenses: {
            payoutMode: 'MANUAL',
            allowAdvances: true,
            currency: 'INR',
            categories: [
                {
                    id: 'travel',
                    name: 'Travel',
                    categoryType: 'Reimbursable',
                    monthlyLimit: null,
                    receiptRequiredAbove: 500,
                },
                {
                    id: 'meals',
                    name: 'Meals',
                    categoryType: 'Reimbursable',
                    monthlyLimit: 5000,
                    receiptRequiredAbove: 300,
                },
                {
                    id: 'fuel',
                    name: 'Fuel',
                    categoryType: 'Reimbursable',
                    monthlyLimit: null,
                    receiptRequiredAbove: 500,
                },
                {
                    id: 'mileage',
                    name: 'Mileage',
                    categoryType: 'Reimbursable',
                    monthlyLimit: null,
                    receiptRequiredAbove: null,
                },
                {
                    id: 'internet_phone',
                    name: 'Internet & phone',
                    categoryType: 'Reimbursable',
                    monthlyLimit: 2000,
                    receiptRequiredAbove: 1,
                },
                {
                    id: 'office_supplies',
                    name: 'Office supplies',
                    categoryType: 'Reimbursable',
                    monthlyLimit: null,
                    receiptRequiredAbove: 500,
                },
                {
                    id: 'other',
                    name: 'Other',
                    categoryType: 'Reimbursable',
                    monthlyLimit: null,
                    receiptRequiredAbove: 500,
                },
            ],
        },
        assets: [
            { id: 'laptop', name: 'Laptop', prefix: 'LAP', isActive: true, customFields: [] },
            { id: 'desktop', name: 'Desktop', prefix: 'DSK', isActive: true, customFields: [] },
            { id: 'phone', name: 'Phone', prefix: 'PHN', isActive: true, customFields: [] },
            { id: 'sim-card', name: 'SIM card', prefix: 'SIM', isActive: true, customFields: [] },
            { id: 'id-card', name: 'ID card', prefix: 'IDC', isActive: true, customFields: [] },
            { id: 'access-card', name: 'Access card', prefix: 'ACC', isActive: true, customFields: [] },
            { id: 'monitor', name: 'Monitor', prefix: 'MON', isActive: true, customFields: [] },
            { id: 'vehicle', name: 'Vehicle', prefix: 'VEH', isActive: true, customFields: [] },
            { id: 'other', name: 'Other', prefix: 'OTH', isActive: true, customFields: [] },
        ],
        letters: {
            companyName: 'WorkDoo Demo Account',
            address: '450 Lexington Ave, New York, NY 10017',
            footerText: 'WorkDoo HRMS · Confidential HR Document',
            signatoryName: 'Emily Taylor',
            signatoryTitle: 'Head of People',
            signatureFileId: null,
            signatureDataUrl: null,
        },
        exit: {
            defaultNoticePeriodDays: 30,
            graceDaysAfterExit: 30,
            dailyRateBasis: 'DIVIDE_30',
            payOutLeaveBalance: true,
            leaveTypesPaidOut: ['earned'],
            encashmentPayBase: 'BASIC',
            maxDaysPaidOut: null,
            exitReasons: ['Better opportunity', 'Compensation', 'Relocation', 'Personal', 'Higher studies', 'Other'],
        },
        hiring: {
            defaultStages: ['Applied', 'Screening', 'Interview', 'Offer', 'Hired'],
            rejectionReasons: [
                'Skill mismatch',
                'Compensation expectations',
                'Culture fit',
                'Position filled',
                'Candidate withdrew',
            ],
        },
        performance: {
            ratingScaleLabels: {
                '1': 'Needs improvement',
                '2': 'Below expectations',
                '3': 'Meets expectations',
                '4': 'Exceeds expectations',
                '5': 'Outstanding',
            },
            incrementMatrix: { '1': 0, '2': 0, '3': 5, '4': 8, '5': 12 },
            competencies: ['Communication', 'Teamwork', 'Problem solving'],
            includeGoalsSection: true,
            reviewQuestions: [
                { id: 'q1', section: 'Performance', prompt: 'Delivery and ownership', type: 'RATING' },
                { id: 'q2', section: 'Performance', prompt: 'Key achievements this period', type: 'TEXT' },
                { id: 'q3', section: 'Performance', prompt: 'Areas to develop', type: 'TEXT' },
            ],
        },
    };
}

export async function ensureSettingsAndListsSeeded(): Promise<CompanySettingsDocument> {
    const SettingsModel = getModel<CompanySettingsDocument>(SETTINGS_MODEL);
    let doc = await SettingsModel.findOne({ singletonKey: 'default' }).exec();
    if (!doc) {
        doc = await SettingsModel.create(buildDefaultSettings());
    }

    const DeptModel = getModel<ListItemDocument>(DEPARTMENT_MODEL);
    for (const name of STANDARD_DEPARTMENTS) {
        const exists = await DeptModel.findOne({ name }).lean().exec();
        if (!exists) {
            await DeptModel.create({ name, isStandard: true, isActive: true });
        }
    }

    const DesigModel = getModel<ListItemDocument>(DESIGNATION_MODEL);
    for (const name of STANDARD_DESIGNATIONS) {
        const exists = await DesigModel.findOne({ name }).lean().exec();
        if (!exists) {
            await DesigModel.create({ name, isStandard: true, isActive: true });
        }
    }

    return doc;
}

export function getSettings(): Promise<CompanySettingsDocument> {
    return ensureSettingsAndListsSeeded();
}

export async function getPublicMeta() {
    const settings = await getSettings();
    return {
        companyName: settings.company.companyName,
        currency: settings.company.currency,
        timezone: settings.company.timezone,
        dateFormat: settings.company.dateFormat,
        weekendDays: settings.company.weekendDays,
        attendance: settings.attendance,
    };
}

export async function updateSettingsSection(
    section: string,
    payload: unknown,
    actor: { userId: string; label: string; employeeCode?: string | null; fullName?: string },
): Promise<CompanySettingsDocument> {
    if (!SETTINGS_SECTIONS.includes(section as (typeof SETTINGS_SECTIONS)[number])) {
        throw new BadRequestError(`Unknown settings section: ${section}`, {
            cause: section,
            key: 'backend.settings.unknown-section',
        });
    }
    const SettingsModel = getModel<CompanySettingsDocument>(SETTINGS_MODEL);
    await ensureSettingsAndListsSeeded();

    const updated = await SettingsModel.findOneAndUpdate(
        { singletonKey: 'default' },
        { $set: { [section]: payload } },
        { new: true },
    ).exec();

    if (!updated) {
        throw new NotFoundError('Settings record missing', {
            cause: section,
            key: 'backend.settings.missing',
        });
    }

    await recordAudit({
        actorUserId: actor.userId,
        actorLabel: actor.employeeCode && actor.fullName ? `${actor.fullName} (${actor.employeeCode})` : actor.label,
        area: 'settings',
        action: `settings.${section}.save`,
        targetType: 'settings',
        targetId: section,
        summary: `Updated ${section} settings`,
    });

    return updated;
}

export function updateSection({
    args,
    request,
}: Props<UpdateSectionArgs, SettingsServices> & { request: { body: unknown } }): Promise<CompanySettingsDocument> {
    return updateSettingsSection(args.section, request.body, {
        userId: args.user.userId,
        label: args.user.email,
        employeeCode: args.user.employeeCode,
        fullName: args.user.fullName,
    });
}

async function listCatalog(modelName: string) {
    await ensureSettingsAndListsSeeded();
    const Model = getModel<ListItemDocument>(modelName);
    return Model.find().sort({ isStandard: -1, name: 1 }).lean().exec();
}

async function createCatalogItem(modelName: string, label: string, actionKey: string, args: CreateListItemArgs) {
    const trimmed = args.name.trim();
    if (!trimmed) {
        throw new BadRequestError(`${label} name is required`, {
            cause: 'empty-name',
            key: `backend.settings.${actionKey}.empty`,
        });
    }
    const Model = getModel<ListItemDocument>(modelName);
    const existing = await Model.findOne({
        name: new RegExp(`^${trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    })
        .lean()
        .exec();
    if (existing) {
        throw new ConflictError(`${label} "${trimmed}" already exists`, {
            cause: trimmed,
            key: `backend.settings.${actionKey}.conflict`,
        });
    }
    const created = await Model.create({ name: trimmed, isStandard: false, isActive: true });
    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'settings',
        action: `settings.${actionKey}.create`,
        targetType: actionKey,
        targetId: String(created._id),
        summary: `Added custom ${label.toLowerCase()} "${trimmed}"`,
    });
    return created;
}

async function deleteCatalogItem(modelName: string, label: string, actionKey: string, args: DeleteListItemArgs) {
    const Model = getModel<ListItemDocument>(modelName);
    const item = await Model.findById(args.id).exec();
    if (!item) {
        throw new NotFoundError(`${label} not found`, {
            cause: args.id,
            key: `backend.settings.${actionKey}.not-found`,
        });
    }
    if (item.isStandard) {
        throw new BadRequestError(`Standard ${label.toLowerCase()}s cannot be deleted`, {
            cause: args.id,
            key: `backend.settings.${actionKey}.standard-protected`,
        });
    }
    await Model.deleteOne({ _id: args.id }).exec();
    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'settings',
        action: `settings.${actionKey}.delete`,
        targetType: actionKey,
        targetId: args.id,
        summary: `Removed custom ${label.toLowerCase()} "${item.name}"`,
    });
    return { deleted: true };
}

export const listDepartments = () => listCatalog(DEPARTMENT_MODEL);
export const createDepartment = ({ args }: Props<CreateListItemArgs, SettingsServices>) =>
    createCatalogItem(DEPARTMENT_MODEL, 'Department', 'department', args);
export const deleteDepartment = ({ args }: Props<DeleteListItemArgs, SettingsServices>) =>
    deleteCatalogItem(DEPARTMENT_MODEL, 'Department', 'department', args);

export const listDesignations = () => listCatalog(DESIGNATION_MODEL);
export const createDesignation = ({ args }: Props<CreateListItemArgs, SettingsServices>) =>
    createCatalogItem(DESIGNATION_MODEL, 'Designation', 'designation', args);
export const deleteDesignation = ({ args }: Props<DeleteListItemArgs, SettingsServices>) =>
    deleteCatalogItem(DESIGNATION_MODEL, 'Designation', 'designation', args);
