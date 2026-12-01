import { Document } from 'mongoose';
import { LoginRole } from '../../core/constants/roles';

export interface UserDocument extends Document {
    email: string;
    employeeCode: string | null;
    fullName: string;
    department: string | null;
    designation: string | null;
    passwordHash: string;
    loginRole: LoginRole;
    isActive: boolean;
    isManager: boolean;
    isHiringManager: boolean;
    hasEmployeeProfile: boolean;
    refreshTokenHash: string | null;
    lastLoginAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
