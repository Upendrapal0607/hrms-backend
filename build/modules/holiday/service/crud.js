"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteHoliday = exports.updateHoliday = exports.createHoliday = exports.listHolidays = void 0;
exports.seedDefaultHolidays = seedDefaultHolidays;
const roles_1 = require("../../../core/constants/roles");
const database_1 = require("../../../core/database");
const core_1 = require("../../../lib/core");
const service_1 = require("../../audit/service");
const constants_1 = require("../constants");
const listHolidays = async ({ services, args }) => {
    const includeUnpublished = (0, roles_1.isAdminPortalRole)(args.user.loginRole);
    const filter = includeUnpublished ? {} : { isPublished: true };
    const [err, items] = await services.db.findMany(constants_1.MODEL, filter, {
        sort: { holidayDate: 1 },
    });
    if (err) {
        throw new core_1.InternalServerError('Failed to fetch holidays', {
            cause: err,
            key: 'backend.holiday.list.db-error',
        });
    }
    return items ?? [];
};
exports.listHolidays = listHolidays;
const createHoliday = async ({ services, args }) => {
    const [err, doc] = await services.db.insertOne(constants_1.MODEL, {
        name: args.name,
        holidayDate: args.holidayDate,
        type: args.type,
        isPublished: args.isPublished,
    });
    if (err || !doc) {
        throw new core_1.InternalServerError('Failed to create holiday', {
            cause: err,
            key: 'backend.holiday.create.db-error',
        });
    }
    await (0, service_1.recordAudit)({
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
exports.createHoliday = createHoliday;
const updateHoliday = async ({ services, args }) => {
    const patch = {};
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
    const [err, updated] = await services.db.updateOne(constants_1.MODEL, { _id: args.id }, { $set: patch });
    if (err) {
        throw new core_1.InternalServerError('Failed to update holiday', {
            cause: err,
            key: 'backend.holiday.update.db-error',
        });
    }
    if (!updated) {
        throw new core_1.NotFoundError('Holiday not found', { cause: args.id, key: 'backend.holiday.not-found' });
    }
    const HolidayModel = (0, database_1.getModel)(constants_1.MODEL);
    const fresh = await HolidayModel.findById(args.id).lean().exec();
    if (!fresh) {
        throw new core_1.NotFoundError('Holiday not found', { cause: args.id, key: 'backend.holiday.not-found' });
    }
    await (0, service_1.recordAudit)({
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
exports.updateHoliday = updateHoliday;
const deleteHoliday = async ({ services, args }) => {
    const [findErr, existing] = await services.db.findById(constants_1.MODEL, args.id);
    if (findErr) {
        throw new core_1.InternalServerError('Failed to look up holiday', {
            cause: findErr,
            key: 'backend.holiday.delete.db-error',
        });
    }
    if (!existing) {
        throw new core_1.NotFoundError('Holiday not found', { cause: args.id, key: 'backend.holiday.not-found' });
    }
    const [delErr] = await services.db.deleteOne(constants_1.MODEL, { _id: args.id });
    if (delErr) {
        throw new core_1.InternalServerError('Failed to delete holiday', {
            cause: delErr,
            key: 'backend.holiday.delete.db-error',
        });
    }
    await (0, service_1.recordAudit)({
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
exports.deleteHoliday = deleteHoliday;
async function seedDefaultHolidays() {
    const HolidayModel = (0, database_1.getModel)(constants_1.MODEL);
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
//# sourceMappingURL=crud.js.map