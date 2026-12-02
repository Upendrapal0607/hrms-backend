"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const constants_1 = require("./constants");
const sch = new mongoose_1.Schema({
    authorUserId: { type: String, required: true, index: true },
    authorEmployeeId: { type: String, default: null, index: true },
    authorName: { type: String, required: true, trim: true },
    recipientEmployeeId: { type: String, required: true, index: true },
    recipientUserId: { type: String, default: null, index: true },
    recipientName: { type: String, required: true, trim: true },
    recipientDepartment: { type: String, default: '', trim: true },
    type: {
        type: String,
        enum: ['PRAISE', 'CONSTRUCTIVE', 'PEER'],
        default: 'PRAISE',
        index: true,
    },
    visibility: {
        type: String,
        enum: ['PUBLIC', 'PRIVATE_TO_RECIPIENT', 'MANAGER_ONLY'],
        default: 'PUBLIC',
        index: true,
    },
    badge: { type: String, default: null, trim: true },
    message: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    likes: { type: [String], default: [] },
}, {
    collection: constants_1.COLLECTION,
    timestamps: true,
});
exports.default = {
    model: constants_1.MODEL,
    schema: sch,
};
//# sourceMappingURL=schema.js.map