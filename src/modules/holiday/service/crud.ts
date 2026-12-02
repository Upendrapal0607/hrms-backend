import { isAdminPortalRole } from '../../../core/constants/roles';
import { getModel } from '../../../core/database';
import { InternalServerError, NotFoundError, Props } from '../../../lib/core';
import { recordAudit } from '../../audit/service';
import { MODEL } from '../constants';
import {
    CreateHolidayArgs,
    DeleteHolidayArgs,
    HolidayBaseArgs,
    HolidayDocument,
    HolidayServices,
    UpdateHolidayArgs,
} from '../types';

export const listHolidays = async ({ services, args }: Props<HolidayBaseArgs, HolidayServices>) => {
    const includeUnpublished = isAdminPortalRole(args.user.loginRole);
    const filter = includeUnpublished ? {} : { isPublished: true };
    const [err, items] = await services.db.findMany<HolidayDocument>(MODEL, filter, {
        sort: { holidayDate: 1 },
    });
    if (err) {
        throw new InternalServerError('Failed to fetch holidays', {
            cause: err,
            key: 'backend.holiday.list.db-error',
        });
    }
    return items ?? [];
};

export const createHoliday = async ({ services, args }: Props<CreateHolidayArgs, HolidayServices>) => {
    const [err, doc] = await services.db.insertOne<HolidayDocument>(MODEL, {
        name: args.name,
        holidayDate: args.holidayDate,
        type: args.type,
        isPublished: args.isPublished,
    });
    if (err || !doc) {
        throw new InternalServerError('Failed to create holiday', {
            cause: err,
            key: 'backend.holiday.create.db-error',
        });
    }
    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'leave',
        action: 'holiday.create',
        targetType: 'holiday',
        targetId: String(doc._id),
        summary: `Added holiday "${doc.name}" on ${doc.holidayDate}`,
    });
    return doc;
};

export const updateHoliday = async ({ services, args }: Props<UpdateHolidayArgs, HolidayServices>) => {
    const patch: Record<string, unknown> = {};
    if (args.name !== undefined) {
        patch.name = args.name;
    }
    if (args.holidayDate !== undefined) {
        patch.holidayDate = args.holidayDate;
    }
    if (args.type !== undefined) {
        patch.type = args.type;
    }
    if (args.isPublished !== undefined) {
        patch.isPublished = args.isPublished;
    }

    const [err, updated] = await services.db.updateOne(MODEL, { _id: args.id }, { $set: patch });
    if (err) {
        throw new InternalServerError('Failed to update holiday', {
            cause: err,
            key: 'backend.holiday.update.db-error',
        });
    }
    if (!updated) {
        throw new NotFoundError('Holiday not found', { cause: args.id, key: 'backend.holiday.not-found' });
    }
    const HolidayModel = getModel<HolidayDocument>(MODEL);
    const fresh = await HolidayModel.findById(args.id).lean().exec();
    if (!fresh) {
        throw new NotFoundError('Holiday not found', { cause: args.id, key: 'backend.holiday.not-found' });
    }
    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'leave',
        action: 'holiday.update',
        targetType: 'holiday',
        targetId: args.id,
        summary: `Updated holiday "${fresh.name}"`,
    });
    return fresh;
};

export const deleteHoliday = async ({ services, args }: Props<DeleteHolidayArgs, HolidayServices>) => {
    const [findErr, existing] = await services.db.findById<HolidayDocument>(MODEL, args.id);
    if (findErr) {
        throw new InternalServerError('Failed to look up holiday', {
            cause: findErr,
            key: 'backend.holiday.delete.db-error',
        });
    }
    if (!existing) {
        throw new NotFoundError('Holiday not found', { cause: args.id, key: 'backend.holiday.not-found' });
    }
    const [delErr] = await services.db.deleteOne(MODEL, { _id: args.id });
    if (delErr) {
        throw new InternalServerError('Failed to delete holiday', {
            cause: delErr,
            key: 'backend.holiday.delete.db-error',
        });
    }
    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'leave',
        action: 'holiday.delete',
        targetType: 'holiday',
        targetId: args.id,
        summary: `Deleted holiday "${existing.name}"`,
    });
    return { deleted: true };
};

export async function seedDefaultHolidays(): Promise<void> {
    const HolidayModel = getModel<HolidayDocument>(MODEL);
    const count = await HolidayModel.countDocuments().exec();
    if (count > 0) {
        return;
    }
    await HolidayModel.insertMany([
        { name: 'Independence Day', holidayDate: '2026-08-15', type: 'NATIONAL', isPublished: true },
        { name: 'Gandhi Jayanti', holidayDate: '2026-10-02', type: 'NATIONAL', isPublished: true },
        { name: 'Durga Puja / Dussehra', holidayDate: '2026-10-20', type: 'REGIONAL', isPublished: true },
        { name: 'Diwali', holidayDate: '2026-11-08', type: 'NATIONAL', isPublished: true },
        { name: 'Christmas Day', holidayDate: '2026-12-25', type: 'NATIONAL', isPublished: true },
    ]);
}
