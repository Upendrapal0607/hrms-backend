import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export type GoalStatus = 'ON_TRACK' | 'AT_RISK' | 'COMPLETED' | 'CANCELLED';
export type CycleStatus = 'DRAFT' | 'ACTIVE' | 'CALIBRATION' | 'RELEASED';
export type ReviewStage = 'SELF_PENDING' | 'PEER_PENDING' | 'MANAGER_PENDING' | 'CALIBRATION' | 'RELEASED';

export interface GoalDocument extends Document {
    employeeId: string;
    employeeName: string;
    department: string;
    title: string;
    description: string;
    metricTarget: string;
    metricCurrent: string;
    progressPercent: number;
    dueDate: string;
    status: GoalStatus;
    checkIns: { note: string; progressPercent: number; authorName: string; createdAt: Date }[];
    createdAt: Date;
    updatedAt: Date;
}

export interface OneOnOneDocument extends Document {
    managerEmployeeId: string;
    managerName: string;
    employeeId: string;
    employeeName: string;
    meetingDate: string;
    agenda: string;
    notes: string;
    actionItems: { text: string; done: boolean }[];
    createdAt: Date;
    updatedAt: Date;
}

export interface ReviewCycleDocument extends Document {
    name: string;
    periodLabel: string;
    status: CycleStatus;
    selfReviewDeadline: string;
    managerReviewDeadline: string;
    createdByName: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface PerformanceReviewDocument extends Document {
    cycleId: string;
    cycleName: string;
    employeeId: string;
    employeeCode: string;
    employeeName: string;
    department: string;
    managerEmployeeId: string | null;
    selfSummary: string;
    selfRating: number | null;
    managerSummary: string;
    managerRating: number | null;
    calibratedRating: number | null;
    stage: ReviewStage;
    peerFeedbacks: {
        reviewerEmployeeId: string;
        reviewerName: string;
        comment: string;
        rating: number;
        submittedAt: Date;
    }[];
    createdAt: Date;
    updatedAt: Date;
}

export interface PerfBaseArgs {
    user: AuthContextUser;
}

export interface ListGoalsArgs extends PerfBaseArgs {
    employeeId?: string;
}

export interface CreateGoalArgs extends PerfBaseArgs {
    employeeId?: string;
    title: string;
    description?: string;
    metricTarget?: string;
    dueDate: string;
}

export interface GoalCheckInArgs extends PerfBaseArgs {
    id: string;
    note: string;
    progressPercent: number;
    status?: GoalStatus;
}

export interface CreateOneOnOneArgs extends PerfBaseArgs {
    employeeId: string;
    meetingDate: string;
    agenda: string;
    notes?: string;
    actionItems?: { text: string; done: boolean }[];
}

export interface CreateCycleArgs extends PerfBaseArgs {
    name: string;
    periodLabel: string;
    selfReviewDeadline: string;
    managerReviewDeadline: string;
}

export interface CycleIdArgs extends PerfBaseArgs {
    id: string;
}

export interface SubmitReviewStageArgs extends PerfBaseArgs {
    id: string;
    summary?: string;
    rating?: number;
}

export interface PerformanceServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    perfSrv: {
        listGoals: (p: Props<ListGoalsArgs, PerformanceServices>) => Promise<GoalDocument[]>;
        createGoal: (p: Props<CreateGoalArgs, PerformanceServices>) => Promise<GoalDocument>;
        checkInGoal: (p: Props<GoalCheckInArgs, PerformanceServices>) => Promise<GoalDocument | null>;
        listOneOnOnes: (p: Props<PerfBaseArgs, PerformanceServices>) => Promise<OneOnOneDocument[]>;
        createOneOnOne: (p: Props<CreateOneOnOneArgs, PerformanceServices>) => Promise<OneOnOneDocument>;
        listCycles: (p: Props<PerfBaseArgs, PerformanceServices>) => Promise<ReviewCycleDocument[]>;
        createCycle: (p: Props<CreateCycleArgs, PerformanceServices>) => Promise<ReviewCycleDocument>;
        launchCycle: (p: Props<CycleIdArgs, PerformanceServices>) => Promise<unknown>;
        listReviews: (p: Props<PerfBaseArgs, PerformanceServices>) => Promise<PerformanceReviewDocument[]>;
        submitSelfReview: (
            p: Props<SubmitReviewStageArgs, PerformanceServices>,
        ) => Promise<PerformanceReviewDocument | null>;
        submitPeerFeedback: (
            p: Props<SubmitReviewStageArgs, PerformanceServices>,
        ) => Promise<PerformanceReviewDocument | null>;
        submitManagerReview: (
            p: Props<SubmitReviewStageArgs, PerformanceServices>,
        ) => Promise<PerformanceReviewDocument | null>;
        calibrateReview: (
            p: Props<SubmitReviewStageArgs, PerformanceServices>,
        ) => Promise<PerformanceReviewDocument | null>;
        releaseReview: (p: Props<CycleIdArgs, PerformanceServices>) => Promise<PerformanceReviewDocument | null>;
    };
}
