"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.designationSchema = exports.departmentSchema = exports.companySettingsSchema = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = require("./constants");
const settingsSch = new mongoose_1.Schema({
    singletonKey: { type: String, default: 'default', unique: true },
    company: { type: mongoose_1.Schema.Types.Mixed, required: true },
    attendance: { type: mongoose_1.Schema.Types.Mixed, required: true },
    leave: { type: mongoose_1.Schema.Types.Mixed, required: true },
    payroll: { type: mongoose_1.Schema.Types.Mixed, required: true },
    expenses: { type: mongoose_1.Schema.Types.Mixed, required: true },
    assets: { type: mongoose_1.Schema.Types.Mixed, required: true },
    letters: { type: mongoose_1.Schema.Types.Mixed, required: true },
    exit: { type: mongoose_1.Schema.Types.Mixed, required: true },
    hiring: { type: mongoose_1.Schema.Types.Mixed, required: true },
    performance: { type: mongoose_1.Schema.Types.Mixed, required: true },
}, {
    collection: constants_1.SETTINGS_COLLECTION,
    timestamps: true,
});
const listItemSch = (collection) => new mongoose_1.Schema({
    name: { type: String, required: true, unique: true, trim: true },
    isStandard: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
}, {
    collection,
    timestamps: true,
});
exports.companySettingsSchema = {
    model: constants_1.SETTINGS_MODEL,
    schema: settingsSch,
};
exports.departmentSchema = {
    model: constants_1.DEPARTMENT_MODEL,
    schema: listItemSch(constants_1.DEPARTMENT_COLLECTION),
};
exports.designationSchema = {
    model: constants_1.DESIGNATION_MODEL,
    schema: listItemSch(constants_1.DESIGNATION_COLLECTION),
};
//# sourceMappingURL=schema.js.map