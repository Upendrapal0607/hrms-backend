import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export type AssetCategory = 'LAPTOP' | 'MONITOR' | 'PHONE' | 'ACCESSORY' | 'SOFTWARE_LICENSE' | 'OTHER';
export type AssetStatus = 'AVAILABLE' | 'ASSIGNED' | 'MAINTENANCE' | 'RETIRED';
export type AssetCondition = 'NEW' | 'GOOD' | 'FAIR' | 'DAMAGED';

export interface AssetDocument extends Document {
    assetTag: string;
    name: string;
    category: AssetCategory;
    brand: string;
    serialNumber: string;
    purchaseDate: string | null;
    purchaseCost: number;
    currency: string;
    warrantyExpiry: string | null;
    condition: AssetCondition;
    status: AssetStatus;
    assignedToEmployeeId: string | null;
    assignedToName: string | null;
    assignedAt: Date | null;
    notes: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface AssetRequestDocument extends Document {
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    assetCategory: AssetCategory;
    justification: string;
    urgency: 'LOW' | 'MEDIUM' | 'HIGH';
    status: 'PENDING' | 'APPROVED' | 'FULFILLED' | 'REJECTED';
    reviewedByUserId: string | null;
    reviewedByName: string | null;
    reviewNote: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface AssetBaseArgs {
    user: AuthContextUser;
}

export interface ListAssetsArgs extends AssetBaseArgs {
    status?: AssetStatus;
    category?: AssetCategory;
    search?: string;
}

export interface CreateAssetArgs extends AssetBaseArgs {
    assetTag?: string;
    name: string;
    category: AssetCategory;
    brand?: string;
    serialNumber?: string;
    purchaseDate?: string | null;
    purchaseCost?: number;
    currency?: string;
    warrantyExpiry?: string | null;
    condition?: AssetCondition;
    notes?: string;
}

export interface UpdateAssetArgs extends Partial<Omit<CreateAssetArgs, 'user'>> {
    user: AuthContextUser;
    id: string;
    status?: AssetStatus;
}

export interface AssignAssetArgs extends AssetBaseArgs {
    id: string;
    employeeId: string;
}

export interface ReturnAssetArgs extends AssetBaseArgs {
    id: string;
    condition: AssetCondition;
}

export interface CreateAssetRequestArgs extends AssetBaseArgs {
    assetCategory: AssetCategory;
    justification: string;
    urgency: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface ListAssetRequestsArgs extends AssetBaseArgs {
    status?: string;
}

export interface DecideAssetRequestArgs extends AssetBaseArgs {
    id: string;
    decision: 'APPROVED' | 'FULFILLED' | 'REJECTED';
    reviewNote?: string;
}

export interface AssetServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    assetSrv: {
        listAssets: (p: Props<ListAssetsArgs, AssetServices>) => Promise<AssetDocument[]>;
        getMyAssetsData: (p: Props<AssetBaseArgs, AssetServices>) => Promise<unknown>;
        createAsset: (p: Props<CreateAssetArgs, AssetServices>) => Promise<AssetDocument>;
        updateAsset: (p: Props<UpdateAssetArgs, AssetServices>) => Promise<AssetDocument | null>;
        assignAsset: (p: Props<AssignAssetArgs, AssetServices>) => Promise<AssetDocument | null>;
        returnAsset: (p: Props<ReturnAssetArgs, AssetServices>) => Promise<AssetDocument | null>;
        requestAsset: (p: Props<CreateAssetRequestArgs, AssetServices>) => Promise<AssetRequestDocument>;
        listAssetRequests: (p: Props<ListAssetRequestsArgs, AssetServices>) => Promise<AssetRequestDocument[]>;
        decideAssetRequest: (p: Props<DecideAssetRequestArgs, AssetServices>) => Promise<AssetRequestDocument | null>;
    };
}
