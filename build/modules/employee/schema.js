"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const roles_1 = require("../../core/constants/roles");
const constants_1 = require("./constants");
const sch = new mongoose_1.Schema({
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
        enum: [roles_1.LoginRole.EMPLOYEE, roles_1.LoginRole.HR, roles_1.LoginRole.FINANCE, roles_1.LoginRole.OWNER],
        default: roles_1.LoginRole.EMPLOYEE,
    },
    canEditProfile: { type: Boolean, default: true },
    profileSetupDone: { type: Boolean, default: true },
    personal: {
        type: mongoose_1.Schema.Types.Mixed,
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
        type: mongoose_1.Schema.Types.Mixed,
        default: () => ({
            bankName: '',
            accountNumber: '',
            ifscCode: '',
            medicalInsuranceSelfFileId: null,
            medicalInsuranceDependantFileId: null,
            cancelledChequeFileId: null,
        }),
    },
    experiences: { type: mongoose_1.Schema.Types.Mixed, default: [] },
    education: { type: mongoose_1.Schema.Types.Mixed, default: [] },
    identityDocs: { type: mongoose_1.Schema.Types.Mixed, default: [] },
    documents: { type: mongoose_1.Schema.Types.Mixed, default: [] },
}, {
    collection: constants_1.COLLECTION,
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
const employeeSchema = {
    model: constants_1.MODEL,
    schema: sch,
};
exports.default = employeeSchema;
//# sourceMappingURL=schema.js.map