import { Schema } from 'mongoose';
import { COLLECTION, MODEL } from './constants';
import { StoredFileDocument } from './types';

const sch = new Schema<StoredFileDocument>(
    {
        storageKey: { type: String, required: true, unique: true },
        originalName: { type: String, required: true },
        mimeType: { type: String, required: true },
        sizeBytes: { type: Number, required: true },
        storageDriver: { type: String, enum: ['local', 's3'], default: 'local' },
        uploadedByUserId: { type: String, default: null },
    },
    {
        collection: COLLECTION,
        timestamps: true,
    },
);

const fileSchema = {
    model: MODEL,
    schema: sch,
};

export default fileSchema;
