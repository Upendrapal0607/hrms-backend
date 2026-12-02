import { Schema } from 'mongoose';
import {
    GOAL_COLLECTION,
    GOAL_MODEL,
    ONE_ON_ONE_COLLECTION,
    ONE_ON_ONE_MODEL,
    REVIEW_COLLECTION,
    REVIEW_CYCLE_COLLECTION,
    REVIEW_CYCLE_MODEL,
    REVIEW_MODEL,
} from './constants';
import { GoalDocument, OneOnOneDocument, PerformanceReviewDocument, ReviewCycleDocument } from './types';

const goalSch = new Schema<GoalDocument>(
    {
        employeeId: { type: String, required: true, index: true },
        employeeName: { type: String, required: true },
        department: { type: String, default: '' },
        title: { type: String, required: true, trim: true },
        description: { type: String, default: '' },
        metricTarget: { type: String, default: '100%' },
        metricCurrent: { type: String, default: '0%' },
        progressPercent: { type: Number, default: 0 },
        dueDate: { type: String, required: true },
        status: {
            type: String,
            enum: ['ON_TRACK', 'AT_RISK', 'COMPLETED', 'CANCELLED'],
            default: 'ON_TRACK',
        },
        checkIns: {
            type: [
                {
                    note: { type: String, required: true },
                    progressPercent: { type: Number, required: true },
                    authorName: { type: String, required: true },
                    createdAt: { type: Date, required: true },
                },
            ],
            default: [],
        },
    },
    { collection: GOAL_COLLECTION, timestamps: true },
);

const oneOnOneSch = new Schema<OneOnOneDocument>(
    {
        managerEmployeeId: { type: String, required: true, index: true },
        managerName: { type: String, required: true },
        employeeId: { type: String, required: true, index: true },
        employeeName: { type: String, required: true },
        meetingDate: { type: String, required: true },
        agenda: { type: String, required: true },
        notes: { type: String, default: '' },
        actionItems: {
            type: [{ text: { type: String, required: true }, done: { type: Boolean, default: false } }],
            default: [],
        },
    },
    { collection: ONE_ON_ONE_COLLECTION, timestamps: true },
);

const cycleSch = new Schema<ReviewCycleDocument>(
    {
        name: { type: String, required: true, trim: true },
        periodLabel: { type: String, required: true },
        status: { type: String, enum: ['DRAFT', 'ACTIVE', 'CALIBRATION', 'RELEASED'], default: 'DRAFT' },
        selfReviewDeadline: { type: String, required: true },
        managerReviewDeadline: { type: String, required: true },
        createdByName: { type: String, required: true },
    },
    { collection: REVIEW_CYCLE_COLLECTION, timestamps: true },
);

const reviewSch = new Schema<PerformanceReviewDocument>(
    {
        cycleId: { type: String, required: true, index: true },
        cycleName: { type: String, required: true },
        employeeId: { type: String, required: true, index: true },
        employeeCode: { type: String, required: true },
        employeeName: { type: String, required: true },
        department: { type: String, default: '' },
        managerEmployeeId: { type: String, default: null, index: true },
        selfSummary: { type: String, default: '' },
        selfRating: { type: Number, default: null },
        managerSummary: { type: String, default: '' },
        managerRating: { type: Number, default: null },
        calibratedRating: { type: Number, default: null },
        stage: {
            type: String,
            enum: ['SELF_PENDING', 'PEER_PENDING', 'MANAGER_PENDING', 'CALIBRATION', 'RELEASED'],
            default: 'SELF_PENDING',
        },
        peerFeedbacks: {
            type: [
                {
                    reviewerEmployeeId: { type: String, required: true },
                    reviewerName: { type: String, required: true },
                    comment: { type: String, required: true },
                    rating: { type: Number, required: true },
                    submittedAt: { type: Date, required: true },
                },
            ],
            default: [],
        },
    },
    { collection: REVIEW_COLLECTION, timestamps: true },
);

export const goalSchema = { model: GOAL_MODEL, schema: goalSch };
export const oneOnOneSchema = { model: ONE_ON_ONE_MODEL, schema: oneOnOneSch };
export const reviewCycleSchema = { model: REVIEW_CYCLE_MODEL, schema: cycleSch };
export const performanceReviewSchema = { model: REVIEW_MODEL, schema: reviewSch };
