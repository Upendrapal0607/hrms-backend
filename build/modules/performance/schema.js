"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.performanceReviewSchema = exports.reviewCycleSchema = exports.oneOnOneSchema = exports.goalSchema = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = require("./constants");
const goalSch = new mongoose_1.Schema({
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
}, { collection: constants_1.GOAL_COLLECTION, timestamps: true });
const oneOnOneSch = new mongoose_1.Schema({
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
}, { collection: constants_1.ONE_ON_ONE_COLLECTION, timestamps: true });
const cycleSch = new mongoose_1.Schema({
    name: { type: String, required: true, trim: true },
    periodLabel: { type: String, required: true },
    status: { type: String, enum: ['DRAFT', 'ACTIVE', 'CALIBRATION', 'RELEASED'], default: 'DRAFT' },
    selfReviewDeadline: { type: String, required: true },
    managerReviewDeadline: { type: String, required: true },
    createdByName: { type: String, required: true },
}, { collection: constants_1.REVIEW_CYCLE_COLLECTION, timestamps: true });
const reviewSch = new mongoose_1.Schema({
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
}, { collection: constants_1.REVIEW_COLLECTION, timestamps: true });
exports.goalSchema = { model: constants_1.GOAL_MODEL, schema: goalSch };
exports.oneOnOneSchema = { model: constants_1.ONE_ON_ONE_MODEL, schema: oneOnOneSch };
exports.reviewCycleSchema = { model: constants_1.REVIEW_CYCLE_MODEL, schema: cycleSch };
exports.performanceReviewSchema = { model: constants_1.REVIEW_MODEL, schema: reviewSch };
//# sourceMappingURL=schema.js.map