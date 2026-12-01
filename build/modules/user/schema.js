"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const roles_1 = require("../../core/constants/roles");
const constants_1 = require("./constants");
const obj = {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    employeeCode: { type: String, default: null, trim: true },
    fullName: { type: String, required: true, trim: true },
    department: { type: String, default: null },
    designation: { type: String, default: null },
    passwordHash: { type: String, required: true },
    loginRole: {
        type: String,
        enum: Object.values(roles_1.LoginRole),
        default: roles_1.LoginRole.EMPLOYEE,
    },
    isActive: { type: Boolean, default: true },
    isManager: { type: Boolean, default: false },
    isHiringManager: { type: Boolean, default: false },
    hasEmployeeProfile: { type: Boolean, default: true },
    refreshTokenHash: { type: String, default: null },
    lastLoginAt: { type: Date, default: null },
};
const sch = new mongoose_1.Schema(obj, {
    collection: constants_1.COLLECTION,
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
sch.index({ employeeCode: 1 }, { unique: true, partialFilterExpression: { employeeCode: { $type: 'string' } } });
const userSchema = {
    model: constants_1.MODEL,
    schema: sch,
};
exports.default = userSchema;
//# sourceMappingURL=schema.js.map