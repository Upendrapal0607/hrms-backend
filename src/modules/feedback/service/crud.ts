import { FULL_ADMIN_ROLES } from '../../../core/constants/roles';
import { getModel } from '../../../core/database';
import { ForbiddenError, InternalServerError, NotFoundError, Props } from '../../../lib/core';
import { recordAudit } from '../../audit/service';
import { MODEL as EMP_MODEL } from '../../employee/constants';
import { EmployeeDocument } from '../../employee/types';
import { MODEL } from '../constants';
import { CreateFeedbackArgs, FeedbackDocument, FeedbackIdArgs, FeedbackServices, ListFeedbackArgs } from '../types';

export const listFeedback = async ({ services, args }: Props<ListFeedbackArgs, FeedbackServices>) => {
    const { db, logger } = services;
    const isAdmin = FULL_ADMIN_ROLES.includes(args.user.loginRole);

    const [empErr, myEmployee] = await db.findOne<EmployeeDocument>(EMP_MODEL, {
        userId: args.user.userId,
    });
    if (empErr) {
        logger.captureError(empErr, { action: 'feedback.list.empLookup' });
        throw new InternalServerError('Failed to load employee profile', {
            cause: empErr,
            key: 'backend.feedback.service.empLookup',
        });
    }

    const myEmpId = myEmployee ? String(myEmployee._id) : null;
    const directReports = myEmpId
        ? (await db.findMany<EmployeeDocument>(EMP_MODEL, { managerId: myEmpId }, { fields: ['_id'], limit: 500 }))[1]
        : [];
    const directReportIds = directReports.map((d) => String(d._id));

    const filter: Record<string, unknown> = {};
    if (args.type) {
        filter.type = args.type;
    }

    if (args.tab === 'received' && myEmpId) {
        filter.recipientEmployeeId = myEmpId;
        if (!isAdmin) {
            filter.visibility = { $in: ['PUBLIC', 'PRIVATE_TO_RECIPIENT'] };
        }
    } else if (args.tab === 'given') {
        filter.authorUserId = args.user.userId;
    } else if (!isAdmin) {
        const visibilityOr: Record<string, unknown>[] = [{ visibility: 'PUBLIC' }, { authorUserId: args.user.userId }];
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
        } else {
            filter.$or = searchOr;
        }
    }

    const page = Math.max(1, args.page || 1);
    const limit = Math.min(100, Math.max(1, args.limit || 25));

    const [[findErr, items], [countErr, total]] = await Promise.all([
        db.findMany<FeedbackDocument>(MODEL, filter, { page, limit, sort: { createdAt: -1 } }),
        db.count(MODEL, filter),
    ]);

    if (findErr || countErr) {
        throw new InternalServerError('Failed to query feedback posts', {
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

export const createFeedback = async ({ services, args }: Props<CreateFeedbackArgs, FeedbackServices>) => {
    const { db } = services;
    const [[recErr, recipient], [, authorEmp]] = await Promise.all([
        db.findById<EmployeeDocument>(EMP_MODEL, args.recipientEmployeeId),
        db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId }),
    ]);

    if (recErr || !recipient) {
        throw new NotFoundError('Recipient employee not found', { key: 'err.feedback.recipient-not-found' });
    }

    const [insertErr, created] = await db.insertOne<FeedbackDocument>(MODEL, {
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
        throw new InternalServerError('Failed to create feedback', {
            cause: insertErr,
            key: 'backend.feedback.service.create',
        });
    }

    await recordAudit({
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

export const toggleFeedbackLike = async ({ services, args }: Props<FeedbackIdArgs, FeedbackServices>) => {
    const { db } = services;
    const [findErr, existing] = await db.findById<FeedbackDocument>(MODEL, args.id);
    if (findErr || !existing) {
        throw new NotFoundError('Feedback item not found', { key: 'err.feedback.not-found' });
    }

    const likes = [...(existing.likes || [])];
    const idx = likes.indexOf(args.user.userId);
    if (idx >= 0) {
        likes.splice(idx, 1);
    } else {
        likes.push(args.user.userId);
    }

    const [updErr] = await db.updateOne(MODEL, { _id: args.id }, { $set: { likes } });
    if (updErr) {
        throw new InternalServerError('Failed to update kudos reaction', {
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

export const deleteFeedback = async ({ services, args }: Props<FeedbackIdArgs, FeedbackServices>) => {
    const { db } = services;
    const [findErr, existing] = await db.findById<FeedbackDocument>(MODEL, args.id);
    if (findErr || !existing) {
        throw new NotFoundError('Feedback item not found', { key: 'err.feedback.not-found' });
    }

    const isAdmin = FULL_ADMIN_ROLES.includes(args.user.loginRole);
    if (!isAdmin && existing.authorUserId !== args.user.userId) {
        throw new ForbiddenError('Only the author or HR/Owner can delete this feedback', {
            key: 'err.feedback.forbidden',
        });
    }

    await db.deleteOne(MODEL, { _id: args.id });
    await recordAudit({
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

export async function seedDefaultFeedback(): Promise<void> {
    const FeedbackModel = getModel<FeedbackDocument>(MODEL);
    const count = await FeedbackModel.countDocuments().exec();
    if (count > 0) {
        return;
    }
    const EmployeeModel = getModel<EmployeeDocument>(EMP_MODEL);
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
