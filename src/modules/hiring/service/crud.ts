import { FULL_ADMIN_ROLES } from '../../../core/constants/roles';
import { getModel } from '../../../core/database';
import { BadRequestError, InternalServerError, NotFoundError, Props } from '../../../lib/core';
import { recordAudit } from '../../audit/service';
import { MODEL as EMP_MODEL } from '../../employee/constants';
import { EmployeeDocument } from '../../employee/types';
import { CANDIDATE_MODEL, JOB_MODEL } from '../constants';
import {
    AddInterviewArgs,
    CandidateDocument,
    CreateOpeningArgs,
    CreateReferralArgs,
    HiringBaseArgs,
    HiringServices,
    JobOpeningDocument,
    ListCandidatesArgs,
    MoveStageArgs,
    PublicApplyArgs,
    UpdateOpeningArgs,
} from '../types';

async function generateNextJobCode(services: HiringServices): Promise<string> {
    const [, total] = await services.db.count(JOB_MODEL);
    return `JOB-${String(total + 1).padStart(4, '0')}`;
}

export const listPublicOpenings = async ({ services }: Props<Record<string, unknown>, HiringServices>) => {
    const [err, items] = await services.db.findMany<JobOpeningDocument>(
        JOB_MODEL,
        { status: 'OPEN', isPublic: true },
        { sort: { createdAt: -1 }, limit: 100 },
    );
    if (err) {
        throw new InternalServerError('Failed to load careers openings', { cause: err, key: 'backend.hiring.public' });
    }
    return items;
};

export const applyPublic = async ({ services, args }: Props<PublicApplyArgs, HiringServices>) => {
    const [, job] = await services.db.findById<JobOpeningDocument>(JOB_MODEL, args.id);
    if (!job || job.status !== 'OPEN') {
        throw new NotFoundError('Job opening is closed or unavailable', { key: 'err.hiring.job-closed' });
    }
    const [err, cand] = await services.db.insertOne<CandidateDocument>(CANDIDATE_MODEL, {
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
        throw new InternalServerError('Failed to submit application', { cause: err, key: 'backend.hiring.apply' });
    }
    return cand;
};

export const listOpenings = async ({ services, args }: Props<HiringBaseArgs, HiringServices>) => {
    const isFull = FULL_ADMIN_ROLES.includes(args.user.loginRole);
    const filter: Record<string, unknown> = {};
    if (!isFull && args.user.isHiringManager) {
        const [, emp] = await services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId });
        if (emp) {
            filter.$or = [{ hiringManagerId: String(emp._id) }, { status: 'OPEN' }];
        }
    }
    const [err, items] = await services.db.findMany<JobOpeningDocument>(JOB_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 200,
    });
    if (err) {
        throw new InternalServerError('Failed to query openings', { cause: err, key: 'backend.hiring.list' });
    }
    return items;
};

export const createOpening = async ({ services, args }: Props<CreateOpeningArgs, HiringServices>) => {
    let mgrName: string | null = null;
    if (args.hiringManagerId) {
        const [, mgr] = await services.db.findById<EmployeeDocument>(EMP_MODEL, args.hiringManagerId);
        mgrName = mgr?.fullName || null;
    }
    const jobCode = await generateNextJobCode(services);
    const [err, doc] = await services.db.insertOne<JobOpeningDocument>(JOB_MODEL, {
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
        throw new InternalServerError('Failed to create job opening', { cause: err, key: 'backend.hiring.create' });
    }
    await recordAudit({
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

export const updateOpening = async ({ services, args }: Props<UpdateOpeningArgs, HiringServices>) => {
    const { id, user, ...fields } = args;
    await services.db.updateOne(JOB_MODEL, { _id: id }, { $set: fields });
    const [, updated] = await services.db.findById<JobOpeningDocument>(JOB_MODEL, id);
    if (!updated) {
        throw new NotFoundError('Job opening not found', { key: 'err.hiring.not-found' });
    }
    await recordAudit({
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

export const listCandidates = async ({ services, args }: Props<ListCandidatesArgs, HiringServices>) => {
    const filter: Record<string, unknown> = {};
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
    const [err, items] = await services.db.findMany<CandidateDocument>(CANDIDATE_MODEL, filter, {
        sort: { createdAt: -1 },
        limit: 500,
    });
    if (err) {
        throw new InternalServerError('Failed to list candidates', { cause: err, key: 'backend.hiring.candidates' });
    }
    return items;
};

export const moveStage = async ({ services, args }: Props<MoveStageArgs, HiringServices>) => {
    const [, cand] = await services.db.findById<CandidateDocument>(CANDIDATE_MODEL, args.id);
    if (!cand) {
        throw new NotFoundError('Candidate not found', { key: 'err.hiring.cand-not-found' });
    }
    const patch: Record<string, unknown> = { stage: args.stage };
    if (args.notes !== undefined) {
        patch.notes = args.notes;
    }
    if (args.offerSalaryCtc !== undefined) {
        patch.offerSalaryCtc = args.offerSalaryCtc;
    }
    await services.db.updateOne(CANDIDATE_MODEL, { _id: args.id }, { $set: patch });
    const [, updated] = await services.db.findById<CandidateDocument>(CANDIDATE_MODEL, args.id);
    await recordAudit({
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

export const addInterview = async ({ services, args }: Props<AddInterviewArgs, HiringServices>) => {
    const [, cand] = await services.db.findById<CandidateDocument>(CANDIDATE_MODEL, args.id);
    if (!cand) {
        throw new NotFoundError('Candidate not found', { key: 'err.hiring.cand-not-found' });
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
    await services.db.updateOne(
        CANDIDATE_MODEL,
        { _id: args.id },
        { $set: { interviews, stage: cand.stage === 'APPLIED' ? 'INTERVIEW' : cand.stage } },
    );
    const [, updated] = await services.db.findById<CandidateDocument>(CANDIDATE_MODEL, args.id);
    return updated;
};

export const createReferral = async ({ services, args }: Props<CreateReferralArgs, HiringServices>) => {
    const [[, job], [, emp]] = await Promise.all([
        services.db.findById<JobOpeningDocument>(JOB_MODEL, args.jobId),
        services.db.findOne<EmployeeDocument>(EMP_MODEL, { userId: args.user.userId }),
    ]);
    if (!job || job.status !== 'OPEN') {
        throw new BadRequestError('Referral target role is not currently open', { key: 'err.hiring.job-closed' });
    }
    const [err, doc] = await services.db.insertOne<CandidateDocument>(CANDIDATE_MODEL, {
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
        throw new InternalServerError('Failed to submit referral', { cause: err, key: 'backend.hiring.referral' });
    }
    return doc;
};

export async function seedDefaultHiring(): Promise<void> {
    const JobModel = getModel<JobOpeningDocument>(JOB_MODEL);
    const count = await JobModel.countDocuments().exec();
    if (count > 0) {
        return;
    }
    const EmployeeModel = getModel<EmployeeDocument>(EMP_MODEL);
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

    const CandidateModel = getModel<CandidateDocument>(CANDIDATE_MODEL);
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
