"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const constants_1 = require("./constants");
const sch = new mongoose_1.Schema({
    name: { type: String, required: true, trim: true },
    holidayDate: { type: String, required: true, index: true },
    type: { type: String, enum: ['NATIONAL', 'REGIONAL', 'OPTIONAL'], default: 'NATIONAL' },
    isPublished: { type: Boolean, default: true },
}, {
    collection: constants_1.COLLECTION,
    timestamps: true,
});
exports.default = {
    model: constants_1.MODEL,
    schema: sch,
};
//# sourceMappingURL=schema.js.map