"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteDocument = exports.getAcknowledgements = exports.acknowledgeDocument = exports.updateDocument = exports.createDocument = exports.listDocuments = void 0;
exports.seedDefaultDocuments = seedDefaultDocuments;
const roles_1 = require("../../../core/constants/roles");
const database_1 = require("../../../core/database");
const core_1 = require("../../../lib/core");
const service_1 = require("../../audit/service");
const constants_1 = require("../../employee/constants");
const constants_2 = require("../constants");
const listDocuments = async ({ services, args }) => {
    const { db } = services;
    const isAdmin = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const [, myEmp] = await db.findOne(constants_1.MODEL, { userId: args.user.userId });
    const myEmpId = myEmp ? String(myEmp._id) : null;
    const filter = {};
    if (args.category) {
        filter.category = args.category;
    }
    if (!isAdmin || !args.includeUnpublished) {
        if (!isAdmin) {
            filter.isPublished = true;
        }
    }
    if (!isAdmin) {
        const allowedTargets = [{ targetRole: 'ALL' }];
        if (args.user.isManager) {
            allowedTargets.push({ targetRole: 'MANAGERS' });
        }
        if (args.user.loginRole === roles_1.LoginRole.FINANCE) {
            allowedTargets.push({ targetRole: 'HR_FINANCE' });
        }
        if (myEmpId) {
            allowedTargets.push({ targetRole: 'SPECIFIC_EMPLOYEE', targetEmployeeId: myEmpId });
        }
        filter.$or = allowedTargets;
    }
    if (args.search?.trim()) {
        const rx = new RegExp(args.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        const searchOr = [{ title: rx }, { description: rx }, { category: rx }];
        if (filter.$or) {
            filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
            delete filter.$or;
        }
        else {
            filter.$or = searchOr;
        }
    }
    const [err, docs] = await db.findMany(constants_2.MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new core_1.InternalServerError('Failed to list documents', {
            cause: err,
            key: 'backend.document.service.list',
        });
    }
    const mapped = docs.map((d) => {
        const acked = (d.acknowledgements || []).find((a) => a.userId === args.user.userId);
        return {
            ...d,
            acknowledgementCount: (d.acknowledgements || []).length,
            acknowledgedByMe: Boolean(acked),
            myAcknowledgedAt: acked?.acknowledgedAt || null,
        };
    });
    if (args.pendingAckOnly) {
        return mapped.filter((d) => d.requiresAcknowledgement && !d.acknowledgedByMe);
    }
    return mapped;
};
exports.listDocuments = listDocuments;
const createDocument = async ({ services, args }) => {
    const { db } = services;
    if (!args.fileId && !args.content?.trim()) {
        throw new core_1.BadRequestError('Provide either an uploaded file or readable policy content', {
            key: 'err.document.content-missing',
        });
    }
    if (args.targetRole === 'SPECIFIC_EMPLOYEE' && !args.targetEmployeeId) {
        throw new core_1.BadRequestError('targetEmployeeId is required when targeting a specific employee', {
            key: 'err.document.target-required',
        });
    }
    const [err, doc] = await db.insertOne(constants_2.MODEL, {
        title: args.title.trim(),
        category: args.category,
        description: args.description?.trim() || '',
        content: args.content?.trim() || null,
        fileId: args.fileId || null,
        fileName: args.fileName || null,
        mimeType: args.mimeType || null,
        sizeBytes: args.sizeBytes ?? null,
        targetRole: args.targetRole,
        targetEmployeeId: args.targetRole === 'SPECIFIC_EMPLOYEE' ? args.targetEmployeeId || null : null,
        requiresAcknowledgement: args.requiresAcknowledgement,
        isPublished: args.isPublished,
        version: args.version?.trim() || '1.0',
        uploadedByUserId: args.user.userId,
        uploadedByName: args.user.fullName,
        acknowledgements: [],
    });
    if (err || !doc) {
        throw new core_1.InternalServerError('Failed to create document', {
            cause: err,
            key: 'backend.document.service.create',
        });
    }
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'documents',
        action: 'document.create',
        targetType: 'company_document',
        targetId: String(doc._id),
        summary: `Published ${doc.category} document "${doc.title}"`,
    });
    return doc;
};
exports.createDocument = createDocument;
const updateDocument = async ({ services, args }) => {
    const { db } = services;
    const { id, user, ...fields } = args;
    const [findErr, existing] = await db.findById(constants_2.MODEL, id);
    if (findErr || !existing) {
        throw new core_1.NotFoundError('Document not found', { key: 'err.document.not-found' });
    }
    await db.updateOne(constants_2.MODEL, { _id: id }, { $set: fields });
    const [, updated] = await db.findById(constants_2.MODEL, id);
    await (0, service_1.recordAudit)({
        actorUserId: user.userId,
        actorLabel: user.email,
        area: 'documents',
        action: 'document.update',
        targetType: 'company_document',
        targetId: id,
        summary: `Updated document "${updated?.title || existing.title}"`,
    });
    return updated;
};
exports.updateDocument = updateDocument;
const acknowledgeDocument = async ({ services, args }) => {
    const { db } = services;
    const [findErr, doc] = await db.findById(constants_2.MODEL, args.id);
    if (findErr || !doc) {
        throw new core_1.NotFoundError('Document not found', { key: 'err.document.not-found' });
    }
    if (!doc.isPublished && !roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole)) {
        throw new core_1.ForbiddenError('This document is not published', { key: 'err.document.unpublished' });
    }
    const existingAck = (doc.acknowledgements || []).find((a) => a.userId === args.user.userId);
    if (existingAck) {
        return {
            _id: String(doc._id),
            acknowledgedByMe: true,
            myAcknowledgedAt: existingAck.acknowledgedAt,
            acknowledgementCount: (doc.acknowledgements || []).length,
        };
    }
    const [, myEmp] = await db.findOne(constants_1.MODEL, { userId: args.user.userId });
    const now = new Date();
    const acks = [
        ...(doc.acknowledgements || []),
        {
            userId: args.user.userId,
            employeeId: myEmp ? String(myEmp._id) : null,
            fullName: args.user.fullName,
            acknowledgedAt: now,
        },
    ];
    await db.updateOne(constants_2.MODEL, { _id: args.id }, { $set: { acknowledgements: acks } });
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'documents',
        action: 'document.acknowledge',
        targetType: 'company_document',
        targetId: args.id,
        summary: `${args.user.fullName} acknowledged "${doc.title}" (v${doc.version})`,
    });
    return {
        _id: String(doc._id),
        acknowledgedByMe: true,
        myAcknowledgedAt: now,
        acknowledgementCount: acks.length,
    };
};
exports.acknowledgeDocument = acknowledgeDocument;
const getAcknowledgements = async ({ services, args }) => {
    const { db } = services;
    const [[findErr, doc], [, activeEmployees]] = await Promise.all([
        db.findById(constants_2.MODEL, args.id),
        db.findMany(constants_1.MODEL, { status: 'ACTIVE' }, { fields: ['_id', 'userId', 'employeeCode', 'fullName', 'department'], limit: 1000 }),
    ]);
    if (findErr || !doc) {
        throw new core_1.NotFoundError('Document not found', { key: 'err.document.not-found' });
    }
    const ackedUserIds = new Set((doc.acknowledgements || []).map((a) => a.userId));
    const pendingEmployees = activeEmployees.filter((e) => !e.userId || !ackedUserIds.has(e.userId));
    return {
        documentId: String(doc._id),
        title: doc.title,
        version: doc.version,
        acknowledged: doc.acknowledgements || [],
        pendingEmployees,
    };
};
exports.getAcknowledgements = getAcknowledgements;
const deleteDocument = async ({ services, args }) => {
    const { db } = services;
    const [findErr, existing] = await db.findById(constants_2.MODEL, args.id);
    if (findErr || !existing) {
        throw new core_1.NotFoundError('Document not found', { key: 'err.document.not-found' });
    }
    await db.deleteOne(constants_2.MODEL, { _id: args.id });
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'documents',
        action: 'document.delete',
        targetType: 'company_document',
        targetId: args.id,
        summary: `Deleted document "${existing.title}"`,
    });
    return { deleted: true };
};
exports.deleteDocument = deleteDocument;
async function seedDefaultDocuments(adminUser) {
    const DocModel = (0, database_1.getModel)(constants_2.MODEL);
    const count = await DocModel.countDocuments().exec();
    if (count > 0) {
        return;
    }
    await DocModel.insertMany([
        {
            title: 'WorkDoo Employee Handbook 2026',
            category: 'HANDBOOK',
            description: 'Core workplace guidelines, attendance etiquette, and code of conduct.',
            content: 'Welcome to WorkDoo!\n\n1. Working Hours & Flexibility\nStandard core hours run from 10:00 AM to 6:30 PM local time with flexible +/- 1 hour window for engineering and product teams.\n\n2. Leave & Time Off\nPlease submit planned annual leave at least 5 business days in advance so your manager can coordinate sprint capacity.\n\n3. Security & Confidentiality\nNever share client credentials, customer datasets, or API keys in public channels.',
            targetRole: 'ALL',
            requiresAcknowledgement: true,
            isPublished: true,
            version: '2.0',
            uploadedByUserId: adminUser.userId,
            uploadedByName: adminUser.fullName,
        },
        {
            title: 'Hybrid & Remote Work Policy',
            category: 'POLICY',
            description: 'Guidelines for remote days, home-office stipend eligibility, and Slack responsiveness.',
            content: 'Hybrid Work Framework\n\n- Employees may work remotely up to 2 days per week with manager alignment.\n- Ensure reliable internet connectivity and attend core team standups with camera on when possible.\n- Attendance check-in should still be logged on remote days.',
            targetRole: 'ALL',
            requiresAcknowledgement: true,
            isPublished: true,
            version: '1.2',
            uploadedByUserId: adminUser.userId,
            uploadedByName: adminUser.fullName,
        },
        {
            title: 'Expense & Travel Reimbursement SOP',
            category: 'COMPLIANCE',
            description: 'Receipt requirements, per-diem caps, and Finance approval SLA.',
            content: 'Expense Claims\n\n- All travel, client meal, and software expense claims over $25 require an itemized receipt.\n- Claims submitted before the 25th of the month are reimbursed with the same month payroll cycle.',
            targetRole: 'ALL',
            requiresAcknowledgement: false,
            isPublished: true,
            version: '1.0',
            uploadedByUserId: adminUser.userId,
            uploadedByName: adminUser.fullName,
        },
    ]);
}
//# sourceMappingURL=crud.js.map