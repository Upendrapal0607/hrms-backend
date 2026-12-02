"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const constants_1 = require("./constants");
const sch = new mongoose_1.Schema({
    storageKey: { type: String, required: true, unique: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },
    storageDriver: { type: String, enum: ['local', 's3'], default: 'local' },
    uploadedByUserId: { type: String, default: null },
}, {
    collection: constants_1.COLLECTION,
    timestamps: true,
});
const fileSchema = {
    model: constants_1.MODEL,
    schema: sch,
};
exports.default = fileSchema;
//# sourceMappingURL=schema.js.map