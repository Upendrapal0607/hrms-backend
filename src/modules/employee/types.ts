import { Document } from 'mongoose';
import { LoginRole } from '../../core/constants/roles';

export interface EmployeeExperience {
    company: string;
    jobTitle: string;
    from: string;
    to: string;
    description: string;
}

export interface EmployeeEducation {
    school: string;
    degree: string;
    fieldOfStudy: string;
    completed: string;
}

export interface EmployeeIdentityDoc {
    docTypeKey: string;
    docNumber: string;
    frontFileId: string | null;
    backFileId: string | null;
}

export interface EmployeeDocumentItem {
    category: string;
    title: string;
    fileId: string;
    sizeBytes: number;
    uploadedAt: string;
}

export interface EmployeeDocument extends Document {
    userId: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    fullName: string;
    workEmail: string;
    workPhone: string | null;
    photoFileId: string | null;
    department: string;
    designation: string;
    managerId: string | null;
    joiningDate: string;
    noticePeriodDays: number | null;
    status: 'ACTIVE' | 'INACTIVE';
    loginRole: LoginRole;
    canEditProfile: boolean;
    profileSetupDone: boolean;
    personal: {
        mobilePhone: string;
        secondaryEmail: string;
        gender: string;
        birthDate: string;
        maritalStatus: string;
        marriageAnniversary: string;
        nationality: string;
        emergencyContactName: string;
        emergencyContactNumber: string;
        emergencyContactRelationship: string;
        currentAddress: string;
        permanentAddress: string;
        expertise: string;
        aboutMe: string;
    };
    bank: {
        bankName: string;
        accountNumber: string;
        ifscCode: string;
        medicalInsuranceSelfFileId: string | null;
        medicalInsuranceDependantFileId: string | null;
        cancelledChequeFileId: string | null;
    };
    experiences: EmployeeExperience[];
    education: EmployeeEducation[];
    identityDocs: EmployeeIdentityDoc[];
    documents: EmployeeDocumentItem[];
    createdAt: Date;
    updatedAt: Date;
}

export interface EmployeeBaseArgs {
    user: import('../../core/hooks').AuthContextUser;
}

export interface EmployeeListArgs extends EmployeeBaseArgs {
    page?: number;
    limit?: number;
    search?: string;
    department?: string;
    status?: string;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
}

export interface EmployeeIdArgs extends EmployeeBaseArgs {
    id: string;
}

export interface OnboardEmployeeArgs extends EmployeeBaseArgs {
    employeeCode?: string | null;
    firstName: string;
    lastName: string;
    workEmail: string;
    workPhone?: string | null;
    photoFileId?: string | null;
    department: string;
    designation: string;
    managerId?: string | null;
    joiningDate: string;
    bank?: { bankName?: string; accountNumber?: string; ifscCode?: string };
    password: string;
    loginRole: LoginRole;
    initialDocument?: {
        category: string;
        title: string;
        fileId: string;
        sizeBytes?: number;
    } | null;
}

export interface ResetPasswordArgs extends EmployeeIdArgs {
    password?: string;
}

export interface EmployeeServices {
    db: import('../../core/database/client').MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    employeeSrv: {
        listEmployees: (
            props: import('../../lib/core').Props<EmployeeListArgs, EmployeeServices>,
        ) => Promise<{ items: Array<Record<string, unknown>>; meta: { page: number; limit: number; total: number } }>;
        getEmployeeById: (
            props: import('../../lib/core').Props<EmployeeIdArgs, EmployeeServices>,
        ) => Promise<EmployeeDocument>;
        generateNextCode: () => Promise<string>;
        onboard: (
            props: import('../../lib/core').Props<OnboardEmployeeArgs, EmployeeServices>,
        ) => Promise<EmployeeDocument>;
        updateByAdmin: (
            props: import('../../lib/core').Props<EmployeeIdArgs, EmployeeServices> & { request: { body: unknown } },
        ) => Promise<EmployeeDocument>;
        resetPassword: (
            props: import('../../lib/core').Props<ResetPasswordArgs, EmployeeServices>,
        ) => Promise<{ employeeCode: string; temporaryPassword: string }>;
        deleteEmployee: (
            props: import('../../lib/core').Props<EmployeeIdArgs, EmployeeServices>,
        ) => Promise<{ deleted: true; employeeCode: string }>;
        getMyProfile: (
            props: import('../../lib/core').Props<EmployeeBaseArgs, EmployeeServices>,
        ) => Promise<EmployeeDocument>;
        updateMyProfile: (
            props: import('../../lib/core').Props<EmployeeBaseArgs, EmployeeServices> & { request: { body: unknown } },
        ) => Promise<EmployeeDocument>;
        exportWorkbook: (props: import('../../lib/core').Props<EmployeeListArgs, EmployeeServices>) => Promise<Buffer>;
        importWorkbook: (
            props: import('../../lib/core').Props<EmployeeBaseArgs, EmployeeServices> & { request: { file?: unknown } },
        ) => Promise<{ created: number; errors: Array<{ row: number; message: string }> }>;
    };
}
