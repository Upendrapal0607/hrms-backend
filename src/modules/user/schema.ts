import { Schema } from 'mongoose';
import { LoginRole } from '../../core/constants/roles';
import { COLLECTION, MODEL } from './constants';
import { UserDocument } from './types';

const obj = {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    employeeCode: { type: String, default: null, trim: true },
    fullName: { type: String, required: true, trim: true },
    department: { type: String, default: null },
    designation: { type: String, default: null },
    passwordHash: { type: String, required: true },
    loginRole: {
        type: String,
        enum: Object.values(LoginRole),
        default: LoginRole.EMPLOYEE,
    },
    isActive: { type: Boolean, default: true },
    isManager: { type: Boolean, default: false },
    isHiringManager: { type: Boolean, default: false },
    hasEmployeeProfile: { type: Boolean, default: true },
    refreshTokenHash: { type: String, default: null },
    lastLoginAt: { type: Date, default: null },
};

const sch = new Schema<UserDocument>(obj, {
    collection: COLLECTION,
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

sch.index({ employeeCode: 1 }, { unique: true, partialFilterExpression: { employeeCode: { $type: 'string' } } });

const userSchema = {
    model: MODEL,
    schema: sch,
};

export default userSchema;
