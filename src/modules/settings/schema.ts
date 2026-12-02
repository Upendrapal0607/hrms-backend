import { Schema } from 'mongoose';
import {
    DEPARTMENT_COLLECTION,
    DEPARTMENT_MODEL,
    DESIGNATION_COLLECTION,
    DESIGNATION_MODEL,
    SETTINGS_COLLECTION,
    SETTINGS_MODEL,
} from './constants';
import { CompanySettingsDocument, ListItemDocument } from './types';

const settingsSch = new Schema<CompanySettingsDocument>(
    {
        singletonKey: { type: String, default: 'default', unique: true },
        company: { type: Schema.Types.Mixed, required: true },
        attendance: { type: Schema.Types.Mixed, required: true },
        leave: { type: Schema.Types.Mixed, required: true },
        payroll: { type: Schema.Types.Mixed, required: true },
        expenses: { type: Schema.Types.Mixed, required: true },
        assets: { type: Schema.Types.Mixed, required: true },
        letters: { type: Schema.Types.Mixed, required: true },
        exit: { type: Schema.Types.Mixed, required: true },
        hiring: { type: Schema.Types.Mixed, required: true },
        performance: { type: Schema.Types.Mixed, required: true },
    },
    {
        collection: SETTINGS_COLLECTION,
        timestamps: true,
    },
);

const listItemSch = (collection: string) =>
    new Schema<ListItemDocument>(
        {
            name: { type: String, required: true, unique: true, trim: true },
            isStandard: { type: Boolean, default: false },
            isActive: { type: Boolean, default: true },
        },
        {
            collection,
            timestamps: true,
        },
    );

export const companySettingsSchema = {
    model: SETTINGS_MODEL,
    schema: settingsSch,
};

export const departmentSchema = {
    model: DEPARTMENT_MODEL,
    schema: listItemSch(DEPARTMENT_COLLECTION),
};

export const designationSchema = {
    model: DESIGNATION_MODEL,
    schema: listItemSch(DESIGNATION_COLLECTION),
};
