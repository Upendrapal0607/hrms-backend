import { getModel } from '../../../core/database';
import { MODEL } from '../constants';
import { UserDocument } from '../types';

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const findByIdentifier = (identifier: string): Promise<UserDocument | null> => {
    const UserModel = getModel<UserDocument>(MODEL);
    const trimmed = identifier.trim();
    const emailCandidate = trimmed.toLowerCase();
    const codeRegex = new RegExp(`^${escapeRegex(trimmed)}$`, 'i');

    return UserModel.findOne({
        $or: [{ email: emailCandidate }, { employeeCode: codeRegex }],
    }).exec();
};

export const findById = (id: string): Promise<UserDocument | null> => {
    const UserModel = getModel<UserDocument>(MODEL);
    return UserModel.findById(id).exec();
};

export const updateRefreshToken = async (userId: string, refreshTokenHash: string | null): Promise<void> => {
    const UserModel = getModel<UserDocument>(MODEL);
    await UserModel.updateOne({ _id: userId }, { $set: { refreshTokenHash } }).exec();
};

export const touchLastLogin = async (userId: string): Promise<void> => {
    const UserModel = getModel<UserDocument>(MODEL);
    await UserModel.updateOne({ _id: userId }, { $set: { lastLoginAt: new Date() } }).exec();
};

export const countUsers = (): Promise<number> => {
    const UserModel = getModel<UserDocument>(MODEL);
    return UserModel.countDocuments().exec();
};
