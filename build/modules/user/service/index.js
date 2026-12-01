"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.countUsers = exports.touchLastLogin = exports.updateRefreshToken = exports.findById = exports.findByIdentifier = void 0;
const database_1 = require("../../../core/database");
const constants_1 = require("../constants");
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
const findByIdentifier = (identifier) => {
    const UserModel = (0, database_1.getModel)(constants_1.MODEL);
    const trimmed = identifier.trim();
    const emailCandidate = trimmed.toLowerCase();
    const codeRegex = new RegExp(`^${escapeRegex(trimmed)}$`, 'i');
    return UserModel.findOne({
        $or: [{ email: emailCandidate }, { employeeCode: codeRegex }],
    }).exec();
};
exports.findByIdentifier = findByIdentifier;
const findById = (id) => {
    const UserModel = (0, database_1.getModel)(constants_1.MODEL);
    return UserModel.findById(id).exec();
};
exports.findById = findById;
const updateRefreshToken = async (userId, refreshTokenHash) => {
    const UserModel = (0, database_1.getModel)(constants_1.MODEL);
    await UserModel.updateOne({ _id: userId }, { $set: { refreshTokenHash } }).exec();
};
exports.updateRefreshToken = updateRefreshToken;
const touchLastLogin = async (userId) => {
    const UserModel = (0, database_1.getModel)(constants_1.MODEL);
    await UserModel.updateOne({ _id: userId }, { $set: { lastLoginAt: new Date() } }).exec();
};
exports.touchLastLogin = touchLastLogin;
const countUsers = () => {
    const UserModel = (0, database_1.getModel)(constants_1.MODEL);
    return UserModel.countDocuments().exec();
};
exports.countUsers = countUsers;
//# sourceMappingURL=index.js.map