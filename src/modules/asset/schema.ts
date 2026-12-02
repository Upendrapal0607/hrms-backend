import { Schema } from 'mongoose';
import { ASSET_COLLECTION, ASSET_MODEL, ASSET_REQUEST_COLLECTION, ASSET_REQUEST_MODEL } from './constants';
import { AssetDocument, AssetRequestDocument } from './types';

const assetSch = new Schema<AssetDocument>(
    {
        assetTag: { type: String, required: true, unique: true, trim: true },
        name: { type: String, required: true, trim: true },
        category: {
            type: String,
            enum: ['LAPTOP', 'MONITOR', 'PHONE', 'ACCESSORY', 'SOFTWARE_LICENSE', 'OTHER'],
            default: 'LAPTOP',
            index: true,
        },
        brand: { type: String, default: '', trim: true },
        serialNumber: { type: String, default: '', trim: true },
        purchaseDate: { type: String, default: null },
        purchaseCost: { type: Number, default: 0 },
        currency: { type: String, default: 'USD' },
        warrantyExpiry: { type: String, default: null },
        condition: {
            type: String,
            enum: ['NEW', 'GOOD', 'FAIR', 'DAMAGED'],
            default: 'GOOD',
        },
        status: {
            type: String,
            enum: ['AVAILABLE', 'ASSIGNED', 'MAINTENANCE', 'RETIRED'],
            default: 'AVAILABLE',
            index: true,
        },
        assignedToEmployeeId: { type: String, default: null, index: true },
        assignedToName: { type: String, default: null },
        assignedAt: { type: Date, default: null },
        notes: { type: String, default: '', trim: true },
    },
    { collection: ASSET_COLLECTION, timestamps: true },
);

const assetRequestSch = new Schema<AssetRequestDocument>(
    {
        employeeId: { type: String, required: true, index: true },
        employeeCode: { type: String, required: true },
        employeeName: { type: String, required: true },
        assetCategory: {
            type: String,
            enum: ['LAPTOP', 'MONITOR', 'PHONE', 'ACCESSORY', 'SOFTWARE_LICENSE', 'OTHER'],
            default: 'LAPTOP',
        },
        justification: { type: String, required: true, trim: true },
        urgency: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' },
        status: {
            type: String,
            enum: ['PENDING', 'APPROVED', 'FULFILLED', 'REJECTED'],
            default: 'PENDING',
            index: true,
        },
        reviewedByUserId: { type: String, default: null },
        reviewedByName: { type: String, default: null },
        reviewNote: { type: String, default: null },
    },
    { collection: ASSET_REQUEST_COLLECTION, timestamps: true },
);

export const assetSchema = { model: ASSET_MODEL, schema: assetSch };
export const assetRequestSchema = { model: ASSET_REQUEST_MODEL, schema: assetRequestSch };
