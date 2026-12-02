"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteFeedback = exports.toggleFeedbackLike = exports.createFeedback = exports.listFeedback = void 0;
exports.seedDefaultFeedback = seedDefaultFeedback;
const roles_1 = require("../../../core/constants/roles");
const database_1 = require("../../../core/database");
const core_1 = require("../../../lib/core");
const service_1 = require("../../audit/service");
const constants_1 = require("../../employee/constants");
const constants_2 = require("../constants");
const listFeedback = async ({ services, args }) => {
    const { db, logger } = services;
    const isAdmin = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const [empErr, myEmployee] = await db.findOne(constants_1.MODEL, {
        userId: args.user.userId,
    });
    if (empErr) {
        logger.captureError(empErr, { action: 'feedback.list.empLookup' });
        throw new core_1.InternalServerError('Failed to load employee profile', {
            cause: empErr,
            key: 'backend.feedback.service.empLookup',
        });
    }
    const myEmpId = myEmployee ? String(myEmployee._id) : null;
    const directReports = myEmpId
        ? (await db.findMany(constants_1.MODEL, { managerId: myEmpId }, { fields: ['_id'], limit: 500 }))[1]
        : [];
    const directReportIds = directReports.map((d) => String(d._id));
    const filter = {};
    if (args.type) {
        filter.type = args.type;
    }
    if (args.tab === 'received' && myEmpId) {
        filter.recipientEmployeeId = myEmpId;
        if (!isAdmin) {
            filter.visibility = { $in: ['PUBLIC', 'PRIVATE_TO_RECIPIENT'] };
        }
    }
    else if (args.tab === 'given') {
        filter.authorUserId = args.user.userId;
    }
    else if (!isAdmin) {
        const visibilityOr = [{ visibility: 'PUBLIC' }, { authorUserId: args.user.userId }];
        if (myEmpId) {
            visibilityOr.push({
                recipientEmployeeId: myEmpId,
                visibility: 'PRIVATE_TO_RECIPIENT',
            });
        }
        if (directReportIds.length > 0) {
            visibilityOr.push({
                recipientEmployeeId: { $in: directReportIds },
                visibility: 'MANAGER_ONLY',
            });
        }
        filter.$or = visibilityOr;
    }
    if (args.search?.trim()) {
        const rx = new RegExp(args.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        const searchOr = [{ authorName: rx }, { recipientName: rx }, { message: rx }, { badge: rx }];
        if (filter.$or) {
            filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
            delete filter.$or;
        }
        else {
            filter.$or = searchOr;
        }
    }
    const page = Math.max(1, args.page || 1);
    const limit = Math.min(100, Math.max(1, args.limit || 25));
    const [[findErr, items], [countErr, total]] = await Promise.all([
        db.findMany(constants_2.MODEL, filter, { page, limit, sort: { createdAt: -1 } }),
        db.count(constants_2.MODEL, filter),
    ]);
    if (findErr || countErr) {
        throw new core_1.InternalServerError('Failed to query feedback posts', {
            cause: findErr || countErr,
            key: 'backend.feedback.service.list',
        });
    }
    return {
        items: items.map((item) => ({
            ...item,
            likeCount: (item.likes || []).length,
            likedByMe: (item.likes || []).includes(args.user.userId),
        })),
        meta: { page, limit, total },
    };
};
exports.listFeedback = listFeedback;
const createFeedback = async ({ services, args }) => {
    const { db } = services;
    const [[recErr, recipient], [, authorEmp]] = await Promise.all([
        db.findById(constants_1.MODEL, args.recipientEmployeeId),
        db.findOne(constants_1.MODEL, { userId: args.user.userId }),
    ]);
    if (recErr || !recipient) {
        throw new core_1.NotFoundError('Recipient employee not found', { key: 'err.feedback.recipient-not-found' });
    }
    const [insertErr, created] = await db.insertOne(constants_2.MODEL, {
        authorUserId: args.user.userId,
        authorEmployeeId: authorEmp ? String(authorEmp._id) : null,
        authorName: args.user.fullName,
        recipientEmployeeId: String(recipient._id),
        recipientUserId: recipient.userId || null,
        recipientName: recipient.fullName,
        recipientDepartment: recipient.department,
        type: args.type,
        visibility: args.visibility,
        badge: args.badge?.trim() || null,
        message: args.message.trim(),
        tags: args.tags || [],
        likes: [],
    });
    if (insertErr || !created) {
        throw new core_1.InternalServerError('Failed to create feedback', {
            cause: insertErr,
            key: 'backend.feedback.service.create',
        });
    }
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'feedback',
        action: 'feedback.create',
        targetType: 'feedback',
        targetId: String(created._id),
        summary: `Sent ${created.type.toLowerCase()} feedback to ${recipient.fullName}`,
    });
    return {
        ...created,
        likeCount: 0,
        likedByMe: false,
    };
};
exports.createFeedback = createFeedback;
const toggleFeedbackLike = async ({ services, args }) => {
    const { db } = services;
    const [findErr, existing] = await db.findById(constants_2.MODEL, args.id);
    if (findErr || !existing) {
        throw new core_1.NotFoundError('Feedback item not found', { key: 'err.feedback.not-found' });
    }
    const likes = [...(existing.likes || [])];
    const idx = likes.indexOf(args.user.userId);
    if (idx >= 0) {
        likes.splice(idx, 1);
    }
    else {
        likes.push(args.user.userId);
    }
    const [updErr] = await db.updateOne(constants_2.MODEL, { _id: args.id }, { $set: { likes } });
    if (updErr) {
        throw new core_1.InternalServerError('Failed to update kudos reaction', {
            cause: updErr,
            key: 'backend.feedback.service.like',
        });
    }
    return {
        _id: String(existing._id),
        likeCount: likes.length,
        likedByMe: likes.includes(args.user.userId),
    };
};
exports.toggleFeedbackLike = toggleFeedbackLike;
const deleteFeedback = async ({ services, args }) => {
    const { db } = services;
    const [findErr, existing] = await db.findById(constants_2.MODEL, args.id);
    if (findErr || !existing) {
        throw new core_1.NotFoundError('Feedback item not found', { key: 'err.feedback.not-found' });
    }
    const isAdmin = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    if (!isAdmin && existing.authorUserId !== args.user.userId) {
        throw new core_1.ForbiddenError('Only the author or HR/Owner can delete this feedback', {
            key: 'err.feedback.forbidden',
        });
    }
    await db.deleteOne(constants_2.MODEL, { _id: args.id });
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'feedback',
        action: 'feedback.delete',
        targetType: 'feedback',
        targetId: args.id,
        summary: `Deleted feedback for ${existing.recipientName}`,
    });
    return { deleted: true };
};
exports.deleteFeedback = deleteFeedback;
async function seedDefaultFeedback() {
    const FeedbackModel = (0, database_1.getModel)(constants_2.MODEL);
    const count = await FeedbackModel.countDocuments().exec();
    if (count > 0) {
        return;
    }
    const EmployeeModel = (0, database_1.getModel)(constants_1.MODEL);
    const [emp1, emp2] = await Promise.all([
        EmployeeModel.findOne({ employeeCode: 'EMP001' }).lean().exec(),
        EmployeeModel.findOne({ employeeCode: 'EMP002' }).lean().exec(),
    ]);
    if (!emp1 || !emp2) {
        return;
    }
    await FeedbackModel.create({
        authorUserId: emp1.userId || String(emp1._id),
        authorEmployeeId: String(emp1._id),
        authorName: emp1.fullName,
        recipientEmployeeId: String(emp2._id),
        recipientUserId: emp2.userId || null,
        recipientName: emp2.fullName,
        recipientDepartment: emp2.department,
        type: 'PRAISE',
        visibility: 'PUBLIC',
        badge: 'Ownership',
        message: 'Huge kudos for shipping the automated CI/CD checks and mentoring new hires smoothly this sprint!',
        tags: ['delivery', 'teamwork'],
        likes: emp1.userId ? [emp1.userId] : [],
    });
}
//# sourceMappingURL=crud.js.map