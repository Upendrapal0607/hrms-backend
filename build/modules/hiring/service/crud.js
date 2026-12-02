"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReferral = exports.addInterview = exports.moveStage = exports.listCandidates = exports.updateOpening = exports.createOpening = exports.listOpenings = exports.applyPublic = exports.listPublicOpenings = void 0;
exports.seedDefaultHiring = seedDefaultHiring;
const roles_1 = require("../../../core/constants/roles");
const database_1 = require("../../../core/database");
const core_1 = require("../../../lib/core");
const service_1 = require("../../audit/service");
const constants_1 = require("../../employee/constants");
const constants_2 = require("../constants");
async function generateNextJobCode(services) {
    const [, total] = await services.db.count(constants_2.JOB_MODEL);
    return `JOB-${String(total + 1).padStart(4, '0')}`;
}
const listPublicOpenings = async ({ services }) => {
    const [err, items] = await services.db.findMany(constants_2.JOB_MODEL, { status: 'OPEN', isPublic: true }, { sort: { createdAt: -1 }, limit: 100 });
    if (err) {
        throw new core_1.InternalServerError('Failed to load careers openings', { cause: err, key: 'backend.hiring.public' });
    }
    return items;
};
exports.listPublicOpenings = listPublicOpenings;
const applyPublic = async ({ services, args }) => {
    const [, job] = await services.db.findById(constants_2.JOB_MODEL, args.id);
    if (!job || job.status !== 'OPEN') {
        throw new core_1.NotFoundError('Job opening is closed or unavailable', { key: 'err.hiring.job-closed' });
    }
    const [err, cand] = await services.db.insertOne(constants_2.CANDIDATE_MODEL, {
        jobId: String(job._id),
        jobTitle: job.title,
        fullName: args.fullName.trim(),
        email: args.email.toLowerCase().trim(),
        phone: args.phone?.trim() || '',
        resumeFileId: args.resumeFileId || null,
        resumeUrl: args.resumeUrl || null,
        source: 'CAREERS',
        stage: 'APPLIED',
        notes: args.notes?.trim() || '',
    });
    if (err || !cand) {
        throw new core_1.InternalServerError('Failed to submit application', { cause: err, key: 'backend.hiring.apply' });
    }
    return cand;
};
exports.applyPublic = applyPublic;
const listOpenings = async ({ services, args }) => {
    const isFull = roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const filter = {};
    if (!isFull && args.user.isHiringManager) {
        const [, emp] = await services.db.findOne(constants_1.MODEL, { userId: args.user.userId });
        if (emp) {
            filter.$or = [{ hiringManagerId: String(emp._id) }, { status: 'OPEN' }];
        }
    }
    const [err, items] = await services.db.findMany(constants_2.JOB_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new core_1.InternalServerError('Failed to query openings', { cause: err, key: 'backend.hiring.list' });
    }
    return items;
};
exports.listOpenings = listOpenings;
const createOpening = async ({ services, args }) => {
    let mgrName = null;
    if (args.hiringManagerId) {
        const [, mgr] = await services.db.findById(constants_1.MODEL, args.hiringManagerId);
        mgrName = mgr?.fullName || null;
    }
    const jobCode = await generateNextJobCode(services);
    const [err, doc] = await services.db.insertOne(constants_2.JOB_MODEL, {
        jobCode,
        title: args.title.trim(),
        department: args.department.trim(),
        location: args.location.trim(),
        employmentType: args.employmentType,
        workMode: args.workMode,
        description: args.description,
        requirements: args.requirements || '',
        openingsCount: args.openingsCount || 1,
        hiringManagerId: args.hiringManagerId || null,
        hiringManagerName: mgrName,
        status: args.status || 'OPEN',
        isPublic: args.isPublic ?? true,
    });
    if (err || !doc) {
        throw new core_1.InternalServerError('Failed to create job opening', { cause: err, key: 'backend.hiring.create' });
    }
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'hiring',
        action: 'job.create',
        targetType: 'job_opening',
        targetId: String(doc._id),
        summary: `Created job opening ${doc.jobCode}: ${doc.title}`,
    });
    return doc;
};
exports.createOpening = createOpening;
const updateOpening = async ({ services, args }) => {
    const { id, user, ...fields } = args;
    await services.db.updateOne(constants_2.JOB_MODEL, { _id: id }, { $set: fields });
    const [, updated] = await services.db.findById(constants_2.JOB_MODEL, id);
    if (!updated) {
        throw new core_1.NotFoundError('Job opening not found', { key: 'err.hiring.not-found' });
    }
    await (0, service_1.recordAudit)({
        actorUserId: user.userId,
        actorLabel: user.email,
        area: 'hiring',
        action: 'job.update',
        targetType: 'job_opening',
        targetId: id,
        summary: `Updated job ${updated.jobCode} (${updated.status})`,
    });
    return updated;
};
exports.updateOpening = updateOpening;
const listCandidates = async ({ services, args }) => {
    const filter = {};
    if (args.jobId) {
        filter.jobId = args.jobId;
    }
    if (args.stage) {
        filter.stage = args.stage;
    }
    if (args.search?.trim()) {
        const rx = new RegExp(args.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ fullName: rx }, { email: rx }, { jobTitle: rx }];
    }
    const [err, items] = await services.db.findMany(constants_2.CANDIDATE_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 500,
    });
    if (err) {
        throw new core_1.InternalServerError('Failed to list candidates', { cause: err, key: 'backend.hiring.candidates' });
    }
    return items;
};
exports.listCandidates = listCandidates;
const moveStage = async ({ services, args }) => {
    const [, cand] = await services.db.findById(constants_2.CANDIDATE_MODEL, args.id);
    if (!cand) {
        throw new core_1.NotFoundError('Candidate not found', { key: 'err.hiring.cand-not-found' });
    }
    const patch = { stage: args.stage };
    if (args.notes !== undefined) {
        patch.notes = args.notes;
    }
    if (args.offerSalaryCtc !== undefined) {
        patch.offerSalaryCtc = args.offerSalaryCtc;
    }
    await services.db.updateOne(constants_2.CANDIDATE_MODEL, { _id: args.id }, { $set: patch });
    const [, updated] = await services.db.findById(constants_2.CANDIDATE_MODEL, args.id);
    await (0, service_1.recordAudit)({
        actorUserId: args.user.userId,
        actorLabel: args.user.email,
        area: 'hiring',
        action: 'candidate.stage',
        targetType: 'candidate',
        targetId: args.id,
        summary: `Moved ${cand.fullName} to stage ${args.stage}`,
    });
    return updated;
};
exports.moveStage = moveStage;
const addInterview = async ({ services, args }) => {
    const [, cand] = await services.db.findById(constants_2.CANDIDATE_MODEL, args.id);
    if (!cand) {
        throw new core_1.NotFoundError('Candidate not found', { key: 'err.hiring.cand-not-found' });
    }
    const interviews = [
        ...(cand.interviews || []),
        {
            roundName: args.roundName,
            scheduledAt: args.scheduledAt,
            interviewerName: args.interviewerName,
            rating: args.rating ?? null,
            feedback: args.feedback || '',
            status: args.rating ? 'COMPLETED' : 'SCHEDULED',
        },
    ];
    await services.db.updateOne(constants_2.CANDIDATE_MODEL, { _id: args.id }, { $set: { interviews, stage: cand.stage === 'APPLIED' ? 'INTERVIEW' : cand.stage } });
    const [, updated] = await services.db.findById(constants_2.CANDIDATE_MODEL, args.id);
    return updated;
};
exports.addInterview = addInterview;
const createReferral = async ({ services, args }) => {
    const [[, job], [, emp]] = await Promise.all([
        services.db.findById(constants_2.JOB_MODEL, args.jobId),
        services.db.findOne(constants_1.MODEL, { userId: args.user.userId }),
    ]);
    if (!job || job.status !== 'OPEN') {
        throw new core_1.BadRequestError('Referral target role is not currently open', { key: 'err.hiring.job-closed' });
    }
    const [err, doc] = await services.db.insertOne(constants_2.CANDIDATE_MODEL, {
        jobId: String(job._id),
        jobTitle: job.title,
        fullName: args.fullName.trim(),
        email: args.email.toLowerCase().trim(),
        phone: args.phone?.trim() || '',
        source: 'REFERRAL',
        referredByEmployeeId: emp ? String(emp._id) : null,
        referredByName: args.user.fullName,
        stage: 'APPLIED',
        notes: args.notes?.trim() || '',
    });
    if (err || !doc) {
        throw new core_1.InternalServerError('Failed to submit referral', { cause: err, key: 'backend.hiring.referral' });
    }
    return doc;
};
exports.createReferral = createReferral;
async function seedDefaultHiring() {
    const JobModel = (0, database_1.getModel)(constants_2.JOB_MODEL);
    const count = await JobModel.countDocuments().exec();
    if (count > 0) {
        return;
    }
    const EmployeeModel = (0, database_1.getModel)(constants_1.MODEL);
    const mgr = await EmployeeModel.findOne({ employeeCode: 'EMP001' }).lean().exec();
    const job = await JobModel.create({
        jobCode: 'JOB-0001',
        title: 'Senior Full-Stack TypeScript Engineer',
        department: 'Engineering',
        location: 'Remote / Bengaluru',
        employmentType: 'FULL_TIME',
        workMode: 'HYBRID',
        description: 'Lead modular SaaS product engineering across Node.js, MongoDB, and React + Mantine.',
        requirements: '4+ years with TypeScript, React, Node.js, MongoDB, automated testing.',
        openingsCount: 2,
        hiringManagerId: mgr ? String(mgr._id) : null,
        hiringManagerName: mgr ? mgr.fullName : null,
        status: 'OPEN',
        isPublic: true,
    });
    await JobModel.create({
        jobCode: 'JOB-0002',
        title: 'People Operations Specialist',
        department: 'Human Resources',
        location: 'San Francisco / Hybrid',
        employmentType: 'FULL_TIME',
        workMode: 'HYBRID',
        description: 'Drive onboarding excellence, compliance policies, and culture programs.',
        requirements: '2+ years in HR operations or talent coordination.',
        openingsCount: 1,
        status: 'OPEN',
        isPublic: true,
    });
    const CandidateModel = (0, database_1.getModel)(constants_2.CANDIDATE_MODEL);
    await CandidateModel.create({
        jobId: String(job._id),
        jobTitle: job.title,
        fullName: 'Aarav Mehta',
        email: 'aarav.mehta@example.com',
        phone: '+91 98100 11223',
        source: 'CAREERS',
        stage: 'INTERVIEW',
        notes: 'Strong system design fundamentals.',
        interviews: [
            {
                roundName: 'Technical Screening',
                scheduledAt: '2026-04-12T10:00',
                interviewerName: mgr?.fullName || 'Tech Lead',
                rating: 4,
                feedback: 'Clean TypeScript solutions and great communication.',
                status: 'COMPLETED',
            },
        ],
    });
}
//# sourceMappingURL=crud.js.map