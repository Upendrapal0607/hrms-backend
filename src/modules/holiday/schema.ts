import { Schema } from 'mongoose';
import { COLLECTION, MODEL } from './constants';
import { HolidayDocument } from './types';

const sch = new Schema<HolidayDocument>(
    {
        name: { type: String, required: true, trim: true },
        holidayDate: { type: String, required: true, index: true },
        type: { type: String, enum: ['NATIONAL', 'REGIONAL', 'OPTIONAL'], default: 'NATIONAL' },
        isPublished: { type: Boolean, default: true },
    },
    {
        collection: COLLECTION,
        timestamps: true,
    },
);

export default {
    model: MODEL,
    schema: sch,
};
