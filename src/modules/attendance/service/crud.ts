import mongoose, { FilterQuery } from 'mongoose';
import { getModel } from '../../../core/database';
import { BadRequestError, ConflictError, NotFoundError, Props } from '../../../lib/core';
import { recordAudit } from '../../audit/service';
import { MODEL as EMP_MODEL } from '../../employee/constants';
import { EmployeeDocument } from '../../employee/types';
import { getSettings, updateSettingsSection } from '../../settings/service';
import { ATTENDANCE_MODEL, CORRECTION_MODEL } from '../constants';
import {
    AttendanceBaseArgs,
    AttendanceCorrectionDocument,
    AttendanceRecordDocument,
    AttendanceServices,
    CorrectionDecisionArgs,
    CorrectionRequestArgs,
    ListAttendanceArgs,
    ManualAttendanceArgs,
    MyAttendanceArgs,
} from '../types';

function formatDateInTz(date: Date, timezone: string): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(date);
}

function getMinutesInTz(date: Date, timezone: string): number {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    }).formatToParts(date);
    const h = Number(parts.find((p) => p.type === 'hour')?.value || 0);
    const m = Number(parts.find((p) => p.type === 'minute')?.value || 0);
    return h * 60 + m;
}

function parseHhMmToMinutes(hhmm: string): number {
    const [h, m] = hhmm.split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
}

async function requireEmployeeByUserId(userId: string) {
    const emp = await getModel<EmployeeDocument>(EMP_MODEL).findOne({ userId }).lean().exec();
    if (!emp) {
        throw new NotFoundError('Employee profile not found', {
            cause: userId,
            key: 'backend.attendance.employee-not-found',
        });
    }
    return emp;
}

async function assertPayrollUnlockedForDate(dateStr: string): Promise<void> {
    const PayrollRunModel = mongoose.models.PayrollRun;
    if (!PayrollRunModel) {
        return;
    }
    const [yearStr, monthStr] = dateStr.split('-');
    const locked = await PayrollRunModel.findOne({
        periodYear: Number(yearStr),
        periodMonth: Number(monthStr),
        status: { $in: ['LOCKED', 'PAID'] },
    })
        .lean()
        .exec();
    if (locked) {
        throw new BadRequestError(
            `Attendance for ${yearStr}-${monthStr} cannot be modified because payroll is locked/paid`,
            { cause: dateStr, key: 'backend.attendance.payroll-locked' },
        );
    }
}

export const clockIn = async ({ args }: Props<AttendanceBaseArgs, AttendanceServices>) => {
    const emp = await requireEmployeeByUserId(args.user.userId);
    const settings = await getSettings();
    const tz = settings.attendance.timezone || settings.company.timezone || 'Asia/Kolkata';
    const now = new Date();
    const todayStr = formatDateInTz(now, tz);

    const AttModel = getModel<AttendanceRecordDocument>(ATTENDANCE_MODEL);
    const existing = await AttModel.findOne({
        employeeId: String(emp._id),
        attendanceDate: todayStr,
    }).exec();

    if (existing && existing.clockIn) {
        throw new ConflictError('You have already clocked in today', {
            cause: todayStr,
            key: 'backend.attendance.already-clocked-in',
        });
    }

    const arrivalMinutes = getMinutesInTz(now, tz);
    const shiftStartMinutes = parseHhMmToMinutes(settings.attendance.shiftStart || '10:30');
    const isLate = arrivalMinutes > shiftStartMinutes + (settings.attendance.graceMinutes || 15);

    const record = await AttModel.findOneAndUpdate(
        { employeeId: String(emp._id), attendanceDate: todayStr },
        {
            $set: {
                clockIn: now,
                status: isLate ? 'LATE' : 'PRESENT',
            },
        },
        { upsert: true, new: true },
    ).exec();

    return record;
};

export const clockOut = async ({ args }: Props<AttendanceBaseArgs, AttendanceServices>) => {
    const emp = await requireEmployeeByUserId(args.user.userId);
    const settings = await getSettings();
    const tz = settings.attendance.timezone || settings.company.timezone || 'Asia/Kolkata';
    const now = new Date();
    const todayStr = formatDateInTz(now, tz);

    const AttModel = getModel<AttendanceRecordDocument>(ATTENDANCE_MODEL);
    const record = await AttModel.findOne({
        employeeId: String(emp._id),
        attendanceDate: todayStr,
    }).exec();

    if (!record || !record.clockIn) {
        throw new BadRequestError('You have not clocked in today', {
            cause: todayStr,
            key: 'backend.attendance.not-clocked-in',
        });
    }
    if (record.clockOut) {
        throw new ConflictError('You have already clocked out today', {
            cause: todayStr,
            key: 'backend.attendance.already-clocked-out',
        });
    }

    record.clockOut = now;
    record.workedMinutes = Math.max(0, Math.round((now.getTime() - record.clockIn.getTime()) / 60000));
    await record.save();
    return record;
};

export const getMyAttendance = async ({ args }: Props<MyAttendanceArgs, AttendanceServices>) => {
    const emp = await requireEmployeeByUserId(args.user.userId);
    const settings = await getSettings();
    const tz = settings.attendance.timezone || settings.company.timezone || 'Asia/Kolkata';
    const todayStr = formatDateInTz(new Date(), tz);
    const activeMonth = args.month || todayStr.slice(0, 7);

    const AttModel = getModel<AttendanceRecordDocument>(ATTENDANCE_MODEL);
    const CorrModel = getModel<AttendanceCorrectionDocument>(CORRECTION_MODEL);

    const [records, todayRecord, corrections] = await Promise.all([
        AttModel.find({
            employeeId: String(emp._id),
            attendanceDate: new RegExp(`^${activeMonth}`),
        })
            .sort({ attendanceDate: -1 })
            .lean()
            .exec(),
        AttModel.findOne({ employeeId: String(emp._id), attendanceDate: todayStr })
            .lean()
            .exec(),
        CorrModel.find({ employeeId: String(emp._id) })
            .sort({ createdAt: -1 })
            .limit(20)
            .lean()
            .exec(),
    ]);

    return {
        todayStr,
        todayRecord,
        records,
        corrections,
        shiftPolicy: settings.attendance,
    };
};

export const requestCorrection = async ({ args }: Props<CorrectionRequestArgs, AttendanceServices>) => {
    const emp = await requireEmployeeByUserId(args.user.userId);
    const settings = await getSettings();
    const windowDays = settings.attendance.correctionWindowDays || 30;
    const reqDate = new Date(`${args.attendanceDate}T00:00:00Z`);
    const diffDays = (Date.now() - reqDate.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays > windowDays || diffDays < -1) {
        throw new BadRequestError(`Correction date must be within the last ${windowDays} days`, {
            cause: args.attendanceDate,
            key: 'backend.attendance.correction-window',
        });
    }

    const CorrModel = getModel<AttendanceCorrectionDocument>(CORRECTION_MODEL);
    return CorrModel.create({
        employeeId: String(emp._id),
        attendanceDate: args.attendanceDate,
        issueType: args.issueType,
        requestedClockIn: args.requestedClockIn || null,
        requestedClockOut: args.requestedClockOut || null,
        reason: args.reason,
        status: 'PENDING',
    });
};

export const listAdminAttendance = async ({ args }: Props<ListAttendanceArgs, AttendanceServices>) => {
    const AttModel = getModel<AttendanceRecordDocument>(ATTENDANCE_MODEL);
    const EmployeeModel = getModel<EmployeeDocument>(EMP_MODEL);
    const settings = await getSettings();
    const tz = settings.attendance.timezone || 'Asia/Kolkata';
    const todayStr = formatDateInTz(new Date(), tz);

    const employees = await EmployeeModel.find({}, { _id: 1, fullName: 1, employeeCode: 1, department: 1 })
        .lean()
        .exec();
    const empMap = new Map(employees.map((e) => [String(e._id), e]));

    const filter: FilterQuery<AttendanceRecordDocument> = {};
    if (args.employeeId && args.employeeId !== 'all') {
        filter.employeeId = args.employeeId;
    }
    if (args.from || args.to) {
        filter.attendanceDate = {};
        if (args.from) {
            (filter.attendanceDate as Record<string, string>).$gte = args.from;
        }
        if (args.to) {
            (filter.attendanceDate as Record<string, string>).$lte = args.to;
        }
    }

    const [records, stillInDocs] = await Promise.all([
        AttModel.find(filter).sort({ attendanceDate: -1, updatedAt: -1 }).limit(200).lean().exec(),
        AttModel.find({ attendanceDate: todayStr, clockIn: { $ne: null }, clockOut: null })
            .lean()
            .exec(),
    ]);

    const searchRx = args.search?.trim()
        ? new RegExp(args.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
        : null;

    const enriched = records
        .map((r) => {
            const emp = empMap.get(r.employeeId);
            return {
                ...r,
                employeeName: emp?.fullName || 'Unknown',
                employeeCode: emp?.employeeCode || '',
                department: emp?.department || '',
            };
        })
        .filter((r) => !searchRx || searchRx.test(r.employeeName) || searchRx.test(r.employeeCode));

    const stillClockedIn = stillInDocs.map((r) => {
        const emp = empMap.get(r.employeeId);
        return {
            ...r,
            employeeName: emp?.fullName || 'Unknown',
            employeeCode: emp?.employeeCode || '',
        };
    });

    return {
        records: enriched,
        stillClockedIn,
        shiftPolicy: settings.attendance,
    };
};

export const adminUpsertAttendance = async ({ args }: Props<ManualAttendanceArgs, AttendanceServices>) => {
    await assertPayrollUnlockedForDate(args.attendanceDate);

    const AttModel = getModel<AttendanceRecordDocument>(ATTENDANCE_MODEL);
    const clockInDate = new Date(`${args.attendanceDate}T${args.clockInTime}:00`);
    const clockOutDate = args.clockOutTime ? new Date(`${args.attendanceDate}T${args.clockOutTime}:00`) : null;
    const workedMinutes = clockOutDate
        ? Math.max(0, Math.round((clockOutDate.getTime() - clockInDate.getTime()) / 60000))
        : 0;

    const saved = await AttModel.findOneAndUpdate(
        { employeeId: args.employeeId, attendanceDate: args.attendanceDate },
        {
            $set: {
                clockIn: clockInDate,
                clockOut: clockOutDate,
                workedMinutes,
                status: 'PRESENT',
                isCorrected: true,
                correctedByUserId: args.user.userId,
                correctionReason: args.reason,
            },
        },
        { upsert: true, new: true },
    ).exec();

    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'attendance',
        action: 'attendance.manual.save',
        targetType: 'attendance',
        targetId: `${args.employeeId}:${args.attendanceDate}`,
        summary: `Updated attendance on ${args.attendanceDate}: ${args.reason}`,
    });

    return saved;
};

export const listCorrectionRequests = async (_props: Props<AttendanceBaseArgs, AttendanceServices>) => {
    const CorrModel = getModel<AttendanceCorrectionDocument>(CORRECTION_MODEL);
    const EmployeeModel = getModel<EmployeeDocument>(EMP_MODEL);
    const [items, emps] = await Promise.all([
        CorrModel.find().sort({ createdAt: -1 }).limit(100).lean().exec(),
        EmployeeModel.find({}, { _id: 1, fullName: 1, employeeCode: 1 }).lean().exec(),
    ]);
    const empMap = new Map(emps.map((e) => [String(e._id), e]));
    return items.map((c) => ({
        ...c,
        employeeName: empMap.get(c.employeeId)?.fullName || 'Unknown',
        employeeCode: empMap.get(c.employeeId)?.employeeCode || '',
    }));
};

export const decideCorrectionRequest = async ({ args }: Props<CorrectionDecisionArgs, AttendanceServices>) => {
    const CorrModel = getModel<AttendanceCorrectionDocument>(CORRECTION_MODEL);
    const corr = await CorrModel.findById(args.id).exec();
    if (!corr) {
        throw new NotFoundError('Correction request not found', {
            cause: args.id,
            key: 'backend.attendance.correction-not-found',
        });
    }
    if (corr.status !== 'PENDING') {
        throw new BadRequestError('Correction request has already been processed', {
            cause: corr.status,
            key: 'backend.attendance.correction-processed',
        });
    }

    if (args.decision === 'APPROVED') {
        await assertPayrollUnlockedForDate(corr.attendanceDate);
        const AttModel = getModel<AttendanceRecordDocument>(ATTENDANCE_MODEL);
        const existing = await AttModel.findOne({
            employeeId: corr.employeeId,
            attendanceDate: corr.attendanceDate,
        }).exec();

        const clockIn = corr.requestedClockIn
            ? new Date(`${corr.attendanceDate}T${corr.requestedClockIn}:00`)
            : existing?.clockIn || new Date(`${corr.attendanceDate}T10:30:00`);
        const clockOut = corr.requestedClockOut
            ? new Date(`${corr.attendanceDate}T${corr.requestedClockOut}:00`)
            : existing?.clockOut || new Date(`${corr.attendanceDate}T19:00:00`);

        await AttModel.findOneAndUpdate(
            { employeeId: corr.employeeId, attendanceDate: corr.attendanceDate },
            {
                $set: {
                    clockIn,
                    clockOut,
                    workedMinutes: Math.max(0, Math.round((clockOut.getTime() - clockIn.getTime()) / 60000)),
                    status: 'PRESENT',
                    isCorrected: true,
                    correctedByUserId: args.user.userId,
                    correctionReason: corr.reason,
                },
            },
            { upsert: true },
        ).exec();
    }

    corr.status = args.decision;
    corr.reviewedByUserId = args.user.userId;
    corr.reviewedAt = new Date();
    await corr.save();

    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'attendance',
        action: `attendance.correction.${args.decision.toLowerCase()}`,
        targetType: 'attendanceCorrection',
        targetId: args.id,
        summary: `${args.decision} attendance correction for ${corr.attendanceDate}`,
    });

    return corr;
};

export const updatePolicy = async ({
    args,
    request,
}: Props<AttendanceBaseArgs, AttendanceServices> & { request: { body: unknown } }) => {
    const updated = await updateSettingsSection('attendance', request.body, {
        userId: args.user.userId,
        label: args.user.email,
    });
    return updated.attendance;
};
