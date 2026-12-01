"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const constants_1 = require("./constants");
const obj = {
    occurredAt: { type: Date, default: () => new Date(), index: true },
    actorUserId: { type: String, default: null },
    actorLabel: { type: String, required: true },
    area: { type: String, required: true, index: true },
    action: { type: String, required: true },
    targetType: { type: String, default: null },
    targetId: { type: String, default: null },
    summary: { type: String, required: true },
    metadataJson: { type: mongoose_1.Schema.Types.Mixed, default: null },
};
const sch = new mongoose_1.Schema(obj, {
    collection: constants_1.COLLECTION,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});
const auditSchema = {
    model: constants_1.MODEL,
    schema: sch,
};
exports.default = auditSchema;
//# sourceMappingURL=schema.js.map