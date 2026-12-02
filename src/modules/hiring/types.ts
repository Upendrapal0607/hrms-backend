import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export type JobStatus = 'DRAFT' | 'OPEN' | 'PAUSED' | 'CLOSED';
export type CandidateStage = 'APPLIED' | 'SCREENING' | 'INTERVIEW' | 'OFFER' | 'HIRED' | 'REJECTED';
export type CandidateSource = 'CAREERS' | 'REFERRAL' | 'LINKEDIN' | 'AGENCY' | 'DIRECT';

export interface JobOpeningDocument extends Document {
    jobCode: string;
    title: string;
    department: string;
    location: string;
    employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
    workMode: 'ONSITE' | 'HYBRID' | 'REMOTE';
    description: string;
    requirements: string;
    openingsCount: number;
    hiringManagerId: string | null;
    hiringManagerName: string | null;
    status: JobStatus;
    isPublic: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface InterviewRound {
    roundName: string;
    scheduledAt: string;
    interviewerName: string;
    rating: number | null;
    feedback: string;
    status: 'SCHEDULED' | 'COMPLETED';
}

export interface CandidateDocument extends Document {
    jobId: string;
    jobTitle: string;
    fullName: string;
    email: string;
    phone: string;
    resumeFileId: string | null;
    resumeUrl: string | null;
    source: CandidateSource;
    referredByEmployeeId: string | null;
    referredByName: string | null;
    stage: CandidateStage;
    notes: string;
    offerSalaryCtc: number | null;
    interviews: InterviewRound[];
    createdAt: Date;
    updatedAt: Date;
}

export interface HiringBaseArgs {
    user: AuthContextUser;
}

export interface PublicApplyArgs {
    id: string;
    fullName: string;
    email: string;
    phone?: string;
    resumeFileId?: string | null;
    resumeUrl?: string | null;
    notes?: string;
}

export interface CreateOpeningArgs extends HiringBaseArgs {
    title: string;
    department: string;
    location: string;
    employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
    workMode: 'ONSITE' | 'HYBRID' | 'REMOTE';
    description: string;
    requirements?: string;
    openingsCount?: number;
    hiringManagerId?: string | null;
    status?: JobStatus;
    isPublic?: boolean;
}

export interface UpdateOpeningArgs extends Partial<Omit<CreateOpeningArgs, 'user'>> {
    user: AuthContextUser;
    id: string;
}

export interface ListCandidatesArgs extends HiringBaseArgs {
    jobId?: string;
    stage?: CandidateStage;
    search?: string;
}

export interface MoveStageArgs extends HiringBaseArgs {
    id: string;
    stage: CandidateStage;
    notes?: string;
    offerSalaryCtc?: number | null;
}

export interface AddInterviewArgs extends HiringBaseArgs {
    id: string;
    roundName: string;
    scheduledAt: string;
    interviewerName: string;
    rating?: number | null;
    feedback?: string;
}

export interface CreateReferralArgs extends HiringBaseArgs {
    jobId: string;
    fullName: string;
    email: string;
    phone?: string;
    notes?: string;
}

export interface HiringServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    hiringSrv: {
        listPublicOpenings: (p: Props<Record<string, unknown>, HiringServices>) => Promise<JobOpeningDocument[]>;
        applyPublic: (p: Props<PublicApplyArgs, HiringServices>) => Promise<CandidateDocument>;
        listOpenings: (p: Props<HiringBaseArgs, HiringServices>) => Promise<JobOpeningDocument[]>;
        createOpening: (p: Props<CreateOpeningArgs, HiringServices>) => Promise<JobOpeningDocument>;
        updateOpening: (p: Props<UpdateOpeningArgs, HiringServices>) => Promise<JobOpeningDocument | null>;
        listCandidates: (p: Props<ListCandidatesArgs, HiringServices>) => Promise<CandidateDocument[]>;
        moveStage: (p: Props<MoveStageArgs, HiringServices>) => Promise<CandidateDocument | null>;
        addInterview: (p: Props<AddInterviewArgs, HiringServices>) => Promise<CandidateDocument | null>;
        createReferral: (p: Props<CreateReferralArgs, HiringServices>) => Promise<CandidateDocument>;
    };
}
