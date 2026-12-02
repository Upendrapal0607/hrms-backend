"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.releaseReview = exports.calibrateReview = exports.submitManagerReview = exports.submitPeerFeedback = exports.submitSelfReview = exports.listReviews = exports.launchCycle = exports.createCycle = exports.listCycles = exports.createOneOnOne = exports.listOneOnOnes = exports.checkInGoal = exports.createGoal = exports.listGoals = void 0;
exports.seedDefaultPerformance = seedDefaultPerformance;
const roles_1 = require("../../../core/constants/roles");
const database_1 = require("../../../core/database");
const core_1 = require("../../../lib/core");
const service_1 = require("../../audit/service");
const constants_1 = require("../../employee/constants");
const constants_2 = require("../constants");
const listGoals = async ({ services, args }) => {
    const isAdmin = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const filter = {};
    if (args.employeeId) {
        filter.employeeId = args.employeeId;
    }
    else if (!isAdmin) {
        const [, myEmp] = await services.db.findOne(constants_1.MODEL, { userId: args.user.userId });
        if (!myEmp) {
            return [];
        }
        const [, reports] = await services.db.findMany(constants_1.MODEL, { managerId: String(myEmp._id) }, { fields: ['_id'], limit: 500 });
        filter.employeeId = { $in: [String(myEmp._id), ...reports.map((r) => String(r._id))] };
    }
    const [err, items] = await services.db.findMany(constants_2.GOAL_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new core_1.InternalServerError('Failed to list goals', { cause: err, key: 'backend.perf.goals' });
    }
    return items;
};
exports.listGoals = listGoals;
const createGoal = async ({ services, args }) => {
    const targetEmp = args.employeeId
        ? (await services.db.findById(constants_1.MODEL, args.employeeId))[1]
        : (await services.db.findOne(constants_1.MODEL, { userId: args.user.userId }))[1];
    if (!targetEmp) {
        throw new core_1.NotFoundError('Employee profile not found', { key: 'err.employee.not-found' });
    }
    const [err, doc] = await services.db.insertOne(constants_2.GOAL_MODEL, {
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
        throw new core_1.InternalServerError('Failed to create goal', { cause: err, key: 'backend.perf.goal.create' });
    }
    return doc;
};
exports.createGoal = createGoal;
const checkInGoal = async ({ services, args }) => {
    const [, goal] = await services.db.findById(constants_2.GOAL_MODEL, args.id);
    if (!goal) {
        throw new core_1.NotFoundError('Goal not found', { key: 'err.perf.goal-not-found' });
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
    await services.db.updateOne(constants_2.GOAL_MODEL, { _id: args.id }, {
        $set: {
            progressPercent: nextProgress,
            metricCurrent: `${nextProgress}%`,
            status: nextStatus,
            checkIns,
        },
    });
    const [, updated] = await services.db.findById(constants_2.GOAL_MODEL, args.id);
    return updated;
};
exports.checkInGoal = checkInGoal;
const listOneOnOnes = async ({ services, args }) => {
    const isAdmin = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const filter = {};
    if (!isAdmin) {
        const [, myEmp] = await services.db.findOne(constants_1.MODEL, { userId: args.user.userId });
        if (!myEmp) {
            return [];
        }
        const myId = String(myEmp._id);
        filter.$or = [{ employeeId: myId }, { managerEmployeeId: myId }];
    }
    const [err, items] = await services.db.findMany(constants_2.ONE_ON_ONE_MODEL, filter, {
        sort: { meetingDate: -1 },
        limit: 100,
    });
    if (err) {
        throw new core_1.InternalServerError('Failed to query 1:1 meetings', { cause: err, key: 'backend.perf.1on1' });
    }
    return items;
};
exports.listOneOnOnes = listOneOnOnes;
const createOneOnOne = async ({ services, args }) => {
    const [[, myEmp], [, reportEmp]] = await Promise.all([
        services.db.findOne(constants_1.MODEL, { userId: args.user.userId }),
        services.db.findById(constants_1.MODEL, args.employeeId),
    ]);
    if (!reportEmp) {
        throw new core_1.NotFoundError('Employee not found', { key: 'err.employee.not-found' });
    }
    const [err, doc] = await services.db.insertOne(constants_2.ONE_ON_ONE_MODEL, {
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
        throw new core_1.InternalServerError('Failed to log 1:1 note', { cause: err, key: 'backend.perf.1on1.create' });
    }
    return doc;
};
exports.createOneOnOne = createOneOnOne;
const listCycles = async ({ services }) => {
    const [err, items] = await services.db.findMany(constants_2.REVIEW_CYCLE_MODEL, {}, { sort: { createdAt: -1 }, limit: 50 });
    if (err) {
        throw new core_1.InternalServerError('Failed to list review cycles', { cause: err, key: 'backend.perf.cycles' });
    }
    return items;
};
exports.listCycles = listCycles;
const createCycle = async ({ services, args }) => {
    const [err, doc] = await services.db.insertOne(constants_2.REVIEW_CYCLE_MODEL, {
        name: args.name.trim(),
        periodLabel: args.periodLabel.trim(),
        status: 'DRAFT',
        selfReviewDeadline: args.selfReviewDeadline,
        managerReviewDeadline: args.managerReviewDeadline,
        createdByName: args.user.fullName,
    });
    if (err || !doc) {
        throw new core_1.InternalServerError('Failed to create review cycle', {
            cause: err,
            key: 'backend.perf.cycle.create',
        });
    }
    return doc;
};
exports.createCycle = createCycle;
const launchCycle = async ({ services, args }) => {
    const [, cycle] = await services.db.findById(constants_2.REVIEW_CYCLE_MODEL, args.id);
    if (!cycle) {
        throw new core_1.NotFoundError('Review cycle not found', { key: 'err.perf.cycle-not-found' });
    }
    const [[, emps], [, existingReviews]] = await Promise.all([
        services.db.findMany(constants_1.MODEL, { status: 'ACTIVE' }, { limit: 1000 }),
        services.db.findMany(constants_2.REVIEW_MODEL, { cycleId: args.id }, { limit: 1000 }),
    ]);
    const coveredSet = new Set(existingReviews.map((r) => r.employeeId));
    let createdCount = 0;
    for (const emp of emps) {
        if (coveredSet.has(String(emp._id))) {
            continue;
        }
        await services.db.insertOne(constants_2.REVIEW_MODEL, {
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
    await services.db.updateOne(constants_2.REVIEW_CYCLE_MODEL, { _id: args.id }, { $set: { status: 'ACTIVE' } });
    await (0, service_1.recordAudit)({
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
exports.launchCycle = launchCycle;
const listReviews = async ({ services, args }) => {
    const isAdmin = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const filter = {};
    if (!isAdmin) {
        const [, myEmp] = await services.db.findOne(constants_1.MODEL, { userId: args.user.userId });
        if (!myEmp) {
            return [];
        }
        const myId = String(myEmp._id);
        filter.$or = [{ employeeId: myId }, { managerEmployeeId: myId }, { stage: { $ne: 'DRAFT' } }];
    }
    const [err, items] = await services.db.findMany(constants_2.REVIEW_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 300,
    });
    if (err) {
        throw new core_1.InternalServerError('Failed to load reviews', { cause: err, key: 'backend.perf.reviews' });
    }
    return items;
};
exports.listReviews = listReviews;
const submitSelfReview = async ({ services, args }) => {
    const [[, review], [, myEmp]] = await Promise.all([
        services.db.findById(constants_2.REVIEW_MODEL, args.id),
        services.db.findOne(constants_1.MODEL, { userId: args.user.userId }),
    ]);
    if (!review) {
        throw new core_1.NotFoundError('Review record not found', { key: 'err.perf.review-not-found' });
    }
    if (!roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole) && (!myEmp || String(myEmp._id) !== review.employeeId)) {
        throw new core_1.ForbiddenError('Only the review subject can submit their self review', { key: 'err.perf.forbidden' });
    }
    await services.db.updateOne(constants_2.REVIEW_MODEL, { _id: args.id }, {
        $set: {
            selfSummary: args.summary?.trim() || '',
            selfRating: args.rating ?? null,
            stage: 'MANAGER_PENDING',
        },
    });
    const [, updated] = await services.db.findById(constants_2.REVIEW_MODEL, args.id);
    return updated;
};
exports.submitSelfReview = submitSelfReview;
const submitPeerFeedback = async ({ services, args }) => {
    const [[, review], [, myEmp]] = await Promise.all([
        services.db.findById(constants_2.REVIEW_MODEL, args.id),
        services.db.findOne(constants_1.MODEL, { userId: args.user.userId }),
    ]);
    if (!review) {
        throw new core_1.NotFoundError('Review record not found', { key: 'err.perf.review-not-found' });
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
    await services.db.updateOne(constants_2.REVIEW_MODEL, { _id: args.id }, { $set: { peerFeedbacks: peers } });
    const [, updated] = await services.db.findById(constants_2.REVIEW_MODEL, args.id);
    return updated;
};
exports.submitPeerFeedback = submitPeerFeedback;
const submitManagerReview = async ({ services, args }) => {
    const [[, review], [, myEmp]] = await Promise.all([
        services.db.findById(constants_2.REVIEW_MODEL, args.id),
        services.db.findOne(constants_1.MODEL, { userId: args.user.userId }),
    ]);
    if (!review) {
        throw new core_1.NotFoundError('Review record not found', { key: 'err.perf.review-not-found' });
    }
    if (!roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole) && (!myEmp || review.managerEmployeeId !== String(myEmp._id))) {
        throw new core_1.ForbiddenError('Only the reporting manager or HR/Owner can submit manager evaluation', {
            key: 'err.perf.forbidden',
        });
    }
    await services.db.updateOne(constants_2.REVIEW_MODEL, { _id: args.id }, {
        $set: {
            managerSummary: args.summary?.trim() || '',
            managerRating: args.rating ?? null,
            calibratedRating: args.rating ?? null,
            stage: 'CALIBRATION',
        },
    });
    const [, updated] = await services.db.findById(constants_2.REVIEW_MODEL, args.id);
    return updated;
};
exports.submitManagerReview = submitManagerReview;
const calibrateReview = async ({ services, args }) => {
    await services.db.updateOne(constants_2.REVIEW_MODEL, { _id: args.id }, { $set: { calibratedRating: args.rating ?? null } });
    const [, updated] = await services.db.findById(constants_2.REVIEW_MODEL, args.id);
    if (!updated) {
        throw new core_1.NotFoundError('Review record not found', { key: 'err.perf.review-not-found' });
    }
    return updated;
};
exports.calibrateReview = calibrateReview;
const releaseReview = async ({ services, args }) => {
    await services.db.updateOne(constants_2.REVIEW_MODEL, { _id: args.id }, { $set: { stage: 'RELEASED' } });
    const [, updated] = await services.db.findById(constants_2.REVIEW_MODEL, args.id);
    if (!updated) {
        throw new core_1.NotFoundError('Review record not found', { key: 'err.perf.review-not-found' });
    }
    await (0, service_1.recordAudit)({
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
exports.releaseReview = releaseReview;
async function seedDefaultPerformance() {
    const CycleModel = (0, database_1.getModel)(constants_2.REVIEW_CYCLE_MODEL);
    const count = await CycleModel.countDocuments().exec();
    if (count > 0) {
        return;
    }
    const EmployeeModel = (0, database_1.getModel)(constants_1.MODEL);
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
        const GoalModel = (0, database_1.getModel)(constants_2.GOAL_MODEL);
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
        const ReviewModel = (0, database_1.getModel)(constants_2.REVIEW_MODEL);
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
//# sourceMappingURL=crud.js.map