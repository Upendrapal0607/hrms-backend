"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.decideAssetRequest = exports.listAssetRequests = exports.requestAsset = exports.returnAsset = exports.assignAsset = exports.updateAsset = exports.createAsset = exports.getMyAssetsData = exports.listAssets = void 0;
exports.seedDefaultAssets = seedDefaultAssets;
const database_1 = require("../../../core/database");
const core_1 = require("../../../lib/core");
const service_1 = require("../../audit/service");
const constants_1 = require("../../employee/constants");
const constants_2 = require("../constants");
async function generateNextAssetTag(services) {
    const [, total] = await services.db.count(constants_2.ASSET_MODEL);
    let seq = total + 1;
    while (seq < total + 500) {
        const tag = `AST-${String(seq).padStart(4, '0')}`;
        const [, existing] = await services.db.findOne(constants_2.ASSET_MODEL, { assetTag: tag });
        if (!existing) {
            return tag;
        }
        seq += 1;
    }
    return `AST-${Date.now()}`;
}
const listAssets = async ({ services, args }) => {
    const filter = {};
    if (args.status) {
        filter.status = args.status;
    }
    if (args.category) {
        filter.category = args.category;
    }
    if (args.search?.trim()) {
        const rx = new RegExp(args.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ assetTag: rx }, { name: rx }, { brand: rx }, { serialNumber: rx }, { assignedToName: rx }];
    }
    const [err, items] = await services.db.findMany(constants_2.ASSET_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new core_1.InternalServerError('Failed to query assets', { cause: err, key: 'backend.asset.list' });
    }
    return items;
};
exports.listAssets = listAssets;
const getMyAssetsData = async ({ services, args }) => {
    const [empErr, emp] = await services.db.findOne(constants_1.MODEL, { userId: args.user.userId });
    if (empErr || !emp) {
        throw new core_1.NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [[, assignedAssets], [, requests]] = await Promise.all([
        services.db.findMany(constants_2.ASSET_MODEL, { assignedToEmployeeId: String(emp._id) }, { sort: { assignedAt: -1 }, limit: 100 }),
        services.db.findMany(constants_2.ASSET_REQUEST_MODEL, { employeeId: String(emp._id) }, { sort: { createdAt: -1 }, limit: 100 }),
    ]);
    return { assignedAssets, requests };
};
exports.getMyAssetsData = getMyAssetsData;
const createAsset = async ({ services, args }) => {
    const tag = args.assetTag?.trim() || (await generateNextAssetTag(services));
    const [, dup] = await services.db.findOne(constants_2.ASSET_MODEL, { assetTag: tag });
    if (dup) {
        throw new core_1.ConflictError(`Asset tag "${tag}" already exists`, { key: 'err.asset.duplicate-tag' });
    }
    const { user, ...payload } = args;
    const [err, doc] = await services.db.insertOne(constants_2.ASSET_MODEL, {
        ...payload,
        assetTag: tag,
        status: 'AVAILABLE',
    });
    if (err || !doc) {
        throw new core_1.InternalServerError('Failed to register asset', { cause: err, key: 'backend.asset.create' });
    }
    await (0, service_1.recordAudit)({
        actorUserId: user.userId,
        actorLabel: user.email,
        area: 'assets',
        action: 'asset.create',
        targetType: 'asset',
        targetId: String(doc._id),
        summary: `Registered asset ${doc.assetTag} (${doc.name})`,
    });
    return doc;
};
exports.createAsset = createAsset;
const updateAsset = async ({ services, args }) => {
    const { id, user, ...fields } = args;
    const [findErr, existing] = await services.db.findById(constants_2.ASSET_MODEL, id);
    if (findErr || !existing) {
        throw new core_1.NotFoundError('Asset not found', { key: 'err.asset.not-found' });
    }
    await services.db.updateOne(constants_2.ASSET_MODEL, { _id: id }, { $set: fields });
    const [, updated] = await services.db.findById(constants_2.ASSET_MODEL, id);
    await (0, service_1.recordAudit)({
        actorUserId: user.userId,
        actorLabel: user.email,
        area: 'assets',
        action: 'asset.update',
        targetType: 'asset',
        targetId: id,
        summary: `Updated asset ${existing.assetTag}`,
    });
    return updated;
};
exports.updateAsset = updateAsset;
const assignAsset = async ({ services, args }) => {
    const [[, asset], [, employee]] = await Promise.all([
        services.db.findById(constants_2.ASSET_MODEL, args.id),
        services.db.findById(constants_1.MODEL, args.employeeId),
    ]);
    if (!asset) {
        throw new core_1.NotFoundError('Asset not found', { key: 'err.asset.not-found' });
    }
    if (!employee) {
        throw new core_1.NotFoundError('Employee not found', { key: 'err.employee.not-found' });
    }
    if (asset.status === 'RETIRED') {
        throw new core_1.BadRequestError('Cannot assign a retired asset', { key: 'err.asset.retired' });
    }
    await services.db.updateOne(constants_2.ASSET_MODEL, { _id: args.id }, {
        $set: {
            assignedToEmployeeId: String(employee._id),
            assignedToName: employee.fullName,
            assignedAt: new Date(),
            status: 'ASSIGNED',
        },
    });
    const [, updated] = await services.db.findById(constants_2.ASSET_MODEL, args.id);
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'assets',
        action: 'asset.assign',
        targetType: 'asset',
        targetId: args.id,
        summary: `Assigned ${asset.assetTag} (${asset.name}) to ${employee.fullName}`,
    });
    return updated;
};
exports.assignAsset = assignAsset;
const returnAsset = async ({ services, args }) => {
    const [, asset] = await services.db.findById(constants_2.ASSET_MODEL, args.id);
    if (!asset) {
        throw new core_1.NotFoundError('Asset not found', { key: 'err.asset.not-found' });
    }
    const prevHolder = asset.assignedToName || 'employee';
    await services.db.updateOne(constants_2.ASSET_MODEL, { _id: args.id }, {
        $set: {
            assignedToEmployeeId: null,
            assignedToName: null,
            assignedAt: null,
            condition: args.condition,
            status: args.condition === 'DAMAGED' ? 'MAINTENANCE' : 'AVAILABLE',
        },
    });
    const [, updated] = await services.db.findById(constants_2.ASSET_MODEL, args.id);
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'assets',
        action: 'asset.return',
        targetType: 'asset',
        targetId: args.id,
        summary: `Returned ${asset.assetTag} from ${prevHolder} (condition: ${args.condition})`,
    });
    return updated;
};
exports.returnAsset = returnAsset;
const requestAsset = async ({ services, args }) => {
    const [, emp] = await services.db.findOne(constants_1.MODEL, { userId: args.user.userId });
    if (!emp) {
        throw new core_1.NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [err, created] = await services.db.insertOne(constants_2.ASSET_REQUEST_MODEL, {
        employeeId: String(emp._id),
        employeeCode: emp.employeeCode,
        employeeName: emp.fullName,
        assetCategory: args.assetCategory,
        justification: args.justification,
        urgency: args.urgency,
        status: 'PENDING',
    });
    if (err || !created) {
        throw new core_1.InternalServerError('Failed to create asset request', { cause: err, key: 'backend.asset.request' });
    }
    return created;
};
exports.requestAsset = requestAsset;
const listAssetRequests = async ({ services, args }) => {
    const filter = args.status ? { status: args.status } : {};
    const [err, items] = await services.db.findMany(constants_2.ASSET_REQUEST_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new core_1.InternalServerError('Failed to list asset requests', { cause: err, key: 'backend.asset.requests' });
    }
    return items;
};
exports.listAssetRequests = listAssetRequests;
const decideAssetRequest = async ({ services, args }) => {
    const [, reqDoc] = await services.db.findById(constants_2.ASSET_REQUEST_MODEL, args.id);
    if (!reqDoc) {
        throw new core_1.NotFoundError('Asset request not found', { key: 'err.asset-request.not-found' });
    }
    await services.db.updateOne(constants_2.ASSET_REQUEST_MODEL, { _id: args.id }, {
        $set: {
            status: args.decision,
            reviewedByUserId: args.user.userId,
            reviewedByName: args.user.fullName,
            reviewNote: args.reviewNote || null,
        },
    });
    const [, updated] = await services.db.findById(constants_2.ASSET_REQUEST_MODEL, args.id);
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'assets',
        action: 'asset.request.decision',
        targetType: 'asset_request',
        targetId: args.id,
        summary: `Marked ${reqDoc.employeeName}'s asset request as ${args.decision}`,
    });
    return updated;
};
exports.decideAssetRequest = decideAssetRequest;
async function seedDefaultAssets() {
    const AssetModel = (0, database_1.getModel)(constants_2.ASSET_MODEL);
    const count = await AssetModel.countDocuments().exec();
    if (count > 0) {
        return;
    }
    const EmployeeModel = (0, database_1.getModel)(constants_1.MODEL);
    const emp1 = await EmployeeModel.findOne({ employeeCode: 'EMP001' }).lean().exec();
    await AssetModel.insertMany([
        {
            assetTag: 'AST-0001',
            name: 'MacBook Pro 14" M3',
            category: 'LAPTOP',
            brand: 'Apple',
            serialNumber: 'C02YM123MD6R',
            purchaseDate: '2025-02-10',
            purchaseCost: 2199,
            currency: 'USD',
            condition: 'GOOD',
            status: emp1 ? 'ASSIGNED' : 'AVAILABLE',
            assignedToEmployeeId: emp1 ? String(emp1._id) : null,
            assignedToName: emp1 ? emp1.fullName : null,
            assignedAt: emp1 ? new Date('2025-02-15') : null,
        },
        {
            assetTag: 'AST-0002',
            name: 'Dell UltraSharp 27" 4K',
            category: 'MONITOR',
            brand: 'Dell',
            serialNumber: 'DL-2723QE-991',
            purchaseDate: '2025-03-01',
            purchaseCost: 620,
            currency: 'USD',
            condition: 'NEW',
            status: 'AVAILABLE',
        },
    ]);
}
//# sourceMappingURL=crud.js.map