import { Schema } from 'mongoose';
import { LoginRole } from '../../core/constants/roles';
import { COLLECTION, MODEL } from './constants';
import { EmployeeDocument } from './types';

const sch = new Schema<EmployeeDocument>(
    {
        userId: { type: String, required: true, unique: true },
        employeeCode: { type: String, required: true, unique: true, trim: true },
        firstName: { type: String, required: true, trim: true },
        lastName: { type: String, required: true, trim: true },
        fullName: { type: String, required: true, trim: true },
        workEmail: { type: String, required: true, unique: true, lowercase: true, trim: true },
        workPhone: { type: String, default: null },
        photoFileId: { type: String, default: null },
        department: { type: String, required: true },
        designation: { type: String, required: true },
        managerId: { type: String, default: null, index: true },
        joiningDate: { type: String, required: true },
        noticePeriodDays: { type: Number, default: null },
        status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE', index: true },
        loginRole: {
            type: String,
            enum: [LoginRole.EMPLOYEE, LoginRole.HR, LoginRole.FINANCE, LoginRole.OWNER],
            default: LoginRole.EMPLOYEE,
        },
        canEditProfile: { type: Boolean, default: true },
        profileSetupDone: { type: Boolean, default: true },
        personal: {
            type: Schema.Types.Mixed,
            default: () => ({
                mobilePhone: '',
                secondaryEmail: '',
                gender: '',
                birthDate: '',
                maritalStatus: '',
                marriageAnniversary: '',
                nationality: '',
                emergencyContactName: '',
                emergencyContactNumber: '',
                emergencyContactRelationship: '',
                currentAddress: '',
                permanentAddress: '',
                expertise: '',
                aboutMe: '',
            }),
        },
        bank: {
            type: Schema.Types.Mixed,
            default: () => ({
                bankName: '',
                accountNumber: '',
                ifscCode: '',
                medicalInsuranceSelfFileId: null,
                medicalInsuranceDependantFileId: null,
                cancelledChequeFileId: null,
            }),
        },
        experiences: { type: Schema.Types.Mixed, default: [] },
        education: { type: Schema.Types.Mixed, default: [] },
        identityDocs: { type: Schema.Types.Mixed, default: [] },
        documents: { type: Schema.Types.Mixed, default: [] },
    },
    {
        collection: COLLECTION,
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    },
);

const employeeSchema = {
    model: MODEL,
    schema: sch,
};

export default employeeSchema;
