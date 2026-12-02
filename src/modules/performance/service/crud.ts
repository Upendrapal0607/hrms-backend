import { FULL_ADMIN_ROLES } from '../../../core/constants/roles';
import { getModel } from '../../../core/database';
import { ForbiddenError, InternalServerError, NotFoundError, Props } from '../../../lib/core';
import { recordAudit } from '../../audit/service';
import { MODEL as EMP_MODEL } from '../../employee/constants';
import { EmployeeDocument } from '../../employee/types';
import { GOAL_MODEL, ONE_ON_ONE_MODEL, REVIEW_CYCLE_MODEL, REVIEW_MODEL } from '../constants';
import {
    CreateCycleArgs,
    CreateGoalArgs,
    CreateOneOnOneArgs,
    CycleIdArgs,
    GoalCheckInArgs,
    GoalDocument,
    ListGoalsArgs,
    OneOnOneDocument,
    PerfBaseArgs,
    PerformanceReviewDocument,
    PerformanceServices,
    ReviewCycleDocument,
    SubmitReviewStageArgs,
} from '../types';

export const listGoals = async ({ services, args }: Props<ListGoalsArgs, PerformanceServices>) => {
    const isAdmin = FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const filter: Record<string, unknown> = {};

    if (args.employeeId) {
        filter.employeeId = args.employeeId;
    } else if (!isAdmin) {
        const [, myEmp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
        if (!myEmp) {
            return [];
        }
        const [, reports] = await services.db.findMany<EmployeeDocument>(
            EMP_MODEL,
            { managerId: String(myEmp._id) },
            { fields: ['_id'], limit: 500 },
        );
        filter.employeeId = { $in: [String(myEmp._id), ...reports.map((r) => String(r._id))] };
    }

    const [err, items] = await services.db.findMany<GoalDocument>(GOAL_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new InternalServerError('Failed to list goals', { cause: err, key: 'backend.perf.goals' });
    }
    return items;
};

export const createGoal = async ({ services, args }: Props<CreateGoalArgs, PerformanceServices>) => {
    const targetEmp = args.employeeId
        ? (await services.db.findById<EmployeeDocument>(EMP_MODEL, args.employeeId))[1]
        : (await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId }))[1];

    if (!targetEmp) {
        throw new NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }

    const [err, doc] = await services.db.insertOne<GoalDocument>(GOAL_MODEL, {
        employeeId: String(targetEmp._id),
        employeeName: targetEmp.fullName,
        department: targetEmp.department,
        title: args.title.trim(),
        description: args.description?.trim() || '',
        metricTarget: args.metricTarget?.trim() || '100%',
        dueDate: args.dueDate,
        progressPercent: 0,
        status: 'ON_TRACK',
        checkIns: [],
    });
    if (err || !doc) {
        throw new InternalServerError('Failed to create goal', { cause: err, key: 'backend.perf.goal.create' });
    }
    return doc;
};

export const checkInGoal = async ({ services, args }: Props<GoalCheckInArgs, PerformanceServices>) => {
    const [, goal] = await services.db.findById<GoalDocument>(GOAL_MODEL, args.id);
    if (!goal) {
        throw new NotFoundError('Goal not found', { key: 'err.perf.goal-not-found' });
    }
    const nextProgress = Math.min(100, Math.max(0, args.progressPercent));
    const nextStatus = nextProgress === 100 ? 'COMPLETED' : args.status || goal.status;
    const checkIns = [
        ...(goal.checkIns || []),
        {
            note: args.note.trim(),
            progressPercent: nextProgress,
            authorName: args.user.fullName,
            createdAt: new Date(),
        },
    ];
    await services.db.updateOne(
        GOAL_MODEL,
        { _id: args.id },
        {
            $set: {
                progressPercent: nextProgress,
                metricCurrent: `${nextProgress}%`,
                status: nextStatus,
                checkIns,
            },
        },
    );
    const [, updated] = await services.db.findById<GoalDocument>(GOAL_MODEL, args.id);
    return updated;
};

export const listOneOnOnes = async ({ services, args }: Props<PerfBaseArgs, PerformanceServices>) => {
    const isAdmin = FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const filter: Record<string, unknown> = {};
    if (!isAdmin) {
        const [, myEmp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
        if (!myEmp) {
            return [];
        }
        const myId = String(myEmp._id);
        filter.$or = [{ employeeId: myId }, { managerEmployeeId: myId }];
    }
    const [err, items] = await services.db.findMany<OneOnOneDocument>(ONE_ON_ONE_MODEL, filter, {
        sort: { meetingDate: -1 },
        limit: 100,
    });
    if (err) {
        throw new InternalServerError('Failed to query 1:1 meetings', { cause: err, key: 'backend.perf.1on1' });
    }
    return items;
};

export const createOneOnOne = async ({ services, args }: Props<CreateOneOnOneArgs, PerformanceServices>) => {
    const [[, myEmp], [, reportEmp]] = await Promise.all([
        services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId }),
        services.db.findById<EmployeeDocument>(EMP_MODEL, args.employeeId),
    ]);
    if (!reportEmp) {
        throw new NotFoundError('Employee not found', { key: 'err.employee.not-found' });
    }
    const [err, doc] = await services.db.insertOne<OneOnOneDocument>(ONE_ON_ONE_MODEL, {
        managerEmployeeId: myEmp ? String(myEmp._id) : args.user.userId,
        managerName: args.user.fullName,
        employeeId: String(reportEmp._id),
        employeeName: reportEmp.fullName,
        meetingDate: args.meetingDate,
        agenda: args.agenda.trim(),
        notes: args.notes?.trim() || '',
        actionItems: args.actionItems || [],
    });
    if (err || !doc) {
        throw new InternalServerError('Failed to log 1:1 note', { cause: err, key: 'backend.perf.1on1.create' });
    }
    return doc;
};

export const listCycles = async ({ services }: Props<PerfBaseArgs, PerformanceServices>) => {
    const [err, items] = await services.db.findMany<ReviewCycleDocument>(
        REVIEW_CYCLE_MODEL,
        {},
        { sort: { createdAt: -1 }, limit: 50 },
    );
    if (err) {
        throw new InternalServerError('Failed to list review cycles', { cause: err, key: 'backend.perf.cycles' });
    }
    return items;
};

export const createCycle = async ({ services, args }: Props<CreateCycleArgs, PerformanceServices>) => {
    const [err, doc] = await services.db.insertOne<ReviewCycleDocument>(REVIEW_CYCLE_MODEL, {
        name: args.name.trim(),
        periodLabel: args.periodLabel.trim(),
        status: 'DRAFT',
        selfReviewDeadline: args.selfReviewDeadline,
        managerReviewDeadline: args.managerReviewDeadline,
        createdByName: args.user.fullName,
    });
    if (err || !doc) {
        throw new InternalServerError('Failed to create review cycle', {
            cause: err,
            key: 'backend.perf.cycle.create',
        });
    }
    return doc;
};

export const launchCycle = async ({ services, args }: Props<CycleIdArgs, PerformanceServices>) => {
    const [, cycle] = await services.db.findById<ReviewCycleDocument>(REVIEW_CYCLE_MODEL, args.id);
    if (!cycle) {
        throw new NotFoundError('Review cycle not found', { key: 'err.perf.cycle-not-found' });
    }

    const [[, emps], [, existingReviews]] = await Promise.all([
        services.db.findMany<EmployeeDocument>(EMP_MODEL, { status: 'ACTIVE' }, { limit: 1000 }),
        services.db.findMany<PerformanceReviewDocument>(REVIEW_MODEL, { cycleId: args.id }, { limit: 1000 }),
    ]);
    const coveredSet = new Set(existingReviews.map((r) => r.employeeId));
    let createdCount = 0;

    for (const emp of emps) {
        if (coveredSet.has(String(emp._id))) {
            continue;
        }
        await services.db.insertOne<PerformanceReviewDocument>(REVIEW_MODEL, {
            cycleId: String(cycle._id),
            cycleName: cycle.name,
            employeeId: String(emp._id),
            employeeCode: emp.employeeCode,
            employeeName: emp.fullName,
            department: emp.department,
            managerEmployeeId: emp.managerId || null,
            stage: 'SELF_PENDING',
            peerFeedbacks: [],
        });
        createdCount += 1;
    }

    await services.db.updateOne(REVIEW_CYCLE_MODEL, { _id: args.id }, { $set: { status: 'ACTIVE' } });
    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'performance',
        action: 'review.cycle.launch',
        targetType: 'review_cycle',
        targetId: args.id,
        summary: `Launched review cycle "${cycle.name}" (${createdCount} employee reviews initialized)`,
    });
    return { cycleId: args.id, initializedCount: createdCount };
};

export const listReviews = async ({ services, args }: Props<PerfBaseArgs, PerformanceServices>) => {
    const isAdmin = FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const filter: Record<string, unknown> = {};
    if (!isAdmin) {
        const [, myEmp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
        if (!myEmp) {
            return [];
        }
        const myId = String(myEmp._id);
        filter.$or = [{ employeeId: myId }, { managerEmployeeId: myId }, { stage: { $ne: 'DRAFT' } }];
    }
    const [err, items] = await services.db.findMany<PerformanceReviewDocument>(REVIEW_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 300,
    });
    if (err) {
        throw new InternalServerError('Failed to load reviews', { cause: err, key: 'backend.perf.reviews' });
    }
    return items;
};

export const submitSelfReview = async ({ services, args }: Props<SubmitReviewStageArgs, PerformanceServices>) => {
    const [[, review], [, myEmp]] = await Promise.all([
        services.db.findById<PerformanceReviewDocument>(REVIEW_MODEL, args.id),
        services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId }),
    ]);
    if (!review) {
        throw new NotFoundError('Review record not found', { key: 'err.perf.review-not-found' });
    }
    if (!FULL_ADMIN_ROLES.includes(args.user.loginRole) && (!myEmp || String(myEmp._id) !== review.employeeId)) {
        throw new ForbiddenError('Only the review subject can submit their self review', { key: 'err.perf.forbidden' });
    }
    await services.db.updateOne(
        REVIEW_MODEL,
        { _id: args.id },
        {
            $set: {
                selfSummary: args.summary?.trim() || '',
                selfRating: args.rating ?? null,
                stage: 'MANAGER_PENDING',
            },
        },
    );
    const [, updated] = await services.db.findById<PerformanceReviewDocument>(REVIEW_MODEL, args.id);
    return updated;
};

export const submitPeerFeedback = async ({ services, args }: Props<SubmitReviewStageArgs, PerformanceServices>) => {
    const [[, review], [, myEmp]] = await Promise.all([
        services.db.findById<PerformanceReviewDocument>(REVIEW_MODEL, args.id),
        services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId }),
    ]);
    if (!review) {
        throw new NotFoundError('Review record not found', { key: 'err.perf.review-not-found' });
    }
    const peers = [
        ...(review.peerFeedbacks || []),
        {
            reviewerEmployeeId: myEmp ? String(myEmp._id) : args.user.userId,
            reviewerName: args.user.fullName,
            comment: args.summary?.trim() || '',
            rating: args.rating ?? 4,
            submittedAt: new Date(),
        },
    ];
    await services.db.updateOne(REVIEW_MODEL, { _id: args.id }, { $set: { peerFeedbacks: peers } });
    const [, updated] = await services.db.findById<PerformanceReviewDocument>(REVIEW_MODEL, args.id);
    return updated;
};

export const submitManagerReview = async ({ services, args }: Props<SubmitReviewStageArgs, PerformanceServices>) => {
    const [[, review], [, myEmp]] = await Promise.all([
        services.db.findById<PerformanceReviewDocument>(REVIEW_MODEL, args.id),
        services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId }),
    ]);
    if (!review) {
        throw new NotFoundError('Review record not found', { key: 'err.perf.review-not-found' });
    }
    if (!FULL_ADMIN_ROLES.includes(args.user.loginRole) && (!myEmp || review.managerEmployeeId !== String(myEmp._id))) {
        throw new ForbiddenError('Only the reporting manager or HR/Owner can submit manager evaluation', {
            key: 'err.perf.forbidden',
        });
    }
    await services.db.updateOne(
        REVIEW_MODEL,
        { _id: args.id },
        {
            $set: {
                managerSummary: args.summary?.trim() || '',
                managerRating: args.rating ?? null,
                calibratedRating: args.rating ?? null,
                stage: 'CALIBRATION',
            },
        },
    );
    const [, updated] = await services.db.findById<PerformanceReviewDocument>(REVIEW_MODEL, args.id);
    return updated;
};

export const calibrateReview = async ({ services, args }: Props<SubmitReviewStageArgs, PerformanceServices>) => {
    await services.db.updateOne(REVIEW_MODEL, { _id: args.id }, { $set: { calibratedRating: args.rating ?? null } });
    const [, updated] = await services.db.findById<PerformanceReviewDocument>(REVIEW_MODEL, args.id);
    if (!updated) {
        throw new NotFoundError('Review record not found', { key: 'err.perf.review-not-found' });
    }
    return updated;
};

export const releaseReview = async ({ services, args }: Props<CycleIdArgs, PerformanceServices>) => {
    await services.db.updateOne(REVIEW_MODEL, { _id: args.id }, { $set: { stage: 'RELEASED' } });
    const [, updated] = await services.db.findById<PerformanceReviewDocument>(REVIEW_MODEL, args.id);
    if (!updated) {
        throw new NotFoundError('Review record not found', { key: 'err.perf.review-not-found' });
    }
    await recordAudit({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'performance',
        action: 'review.release',
        targetType: 'performance_review',
        targetId: args.id,
        summary: `Released final rating (${updated.calibratedRating || updated.managerRating || 'N/A'}) to ${updated.employeeName}`,
    });
    return updated;
};

export async function seedDefaultPerformance(): Promise<void> {
    const CycleModel = getModel<ReviewCycleDocument>(REVIEW_CYCLE_MODEL);
    const count = await CycleModel.countDocuments().exec();
    if (count > 0) {
        return;
    }
    const EmployeeModel = getModel<EmployeeDocument>(EMP_MODEL);
    const [emp1, emp2] = await Promise.all([
        EmployeeModel.findOne({ employeeCode: 'EMP001' }).lean().exec(),
        EmployeeModel.findOne({ employeeCode: 'EMP002' }).lean().exec(),
    ]);

    const cycle = await CycleModel.create({
        name: 'Mid-Year Performance Review 2026',
        periodLabel: '2026-H1',
        status: 'ACTIVE',
        selfReviewDeadline: '2026-06-20',
        managerReviewDeadline: '2026-06-30',
        createdByName: 'WorkDoo HR',
    });

    if (emp2) {
        const GoalModel = getModel<GoalDocument>(GOAL_MODEL);
        await GoalModel.create({
            employeeId: String(emp2._id),
            employeeName: emp2.fullName,
            department: emp2.department,
            title: 'Ship Automated HRMS Self-Service Flows with 95% Test Coverage',
            description: 'Complete attendance, leave, and payslip modules ahead of client go-live.',
            metricTarget: '95%',
            metricCurrent: '70%',
            progressPercent: 70,
            dueDate: '2026-06-30',
            status: 'ON_TRACK',
        });

        const ReviewModel = getModel<PerformanceReviewDocument>(REVIEW_MODEL);
        await ReviewModel.create({
            cycleId: String(cycle._id),
            cycleName: cycle.name,
            employeeId: String(emp2._id),
            employeeCode: emp2.employeeCode,
            employeeName: emp2.fullName,
            department: emp2.department,
            managerEmployeeId: emp1 ? String(emp1._id) : null,
            stage: 'SELF_PENDING',
        });
    }
}
