import { Schema } from 'mongoose';
import { COLLECTION, MODEL } from './constants';
import { AuditLogDocument } from './types';

const obj = {
    occurredAt: { type: Date, default: () => new Date(), index: true },
    actorUserId: { type: String, default: null },
    actorLabel: { type: String, required: true },
    area: { type: String, required: true, index: true },
    action: { type: String, required: true },
    targetType: { type: String, default: null },
    targetId: { type: String, default: null },
    summary: { type: String, required: true },
    metadataJson: { type: Schema.Types.Mixed, default: null },
};

const sch = new Schema<AuditLogDocument>(obj, {
    collection: COLLECTION,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
});

const auditSchema = {
    model: MODEL,
    schema: sch,
};

export default auditSchema;
