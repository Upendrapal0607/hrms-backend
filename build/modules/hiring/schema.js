"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.candidateSchema = exports.jobOpeningSchema = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = require("./constants");
const jobSch = new mongoose_1.Schema({
    jobCode: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    employmentType: {
        type: String,
        enum: ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN'],
        default: 'FULL_TIME',
    },
    workMode: { type: String, enum: ['ONSITE', 'HYBRID', 'REMOTE'], default: 'HYBRID' },
    description: { type: String, required: true },
    requirements: { type: String, default: '' },
    openingsCount: { type: Number, default: 1 },
    hiringManagerId: { type: String, default: null },
    hiringManagerName: { type: String, default: null },
    status: { type: String, enum: ['DRAFT', 'OPEN', 'PAUSED', 'CLOSED'], default: 'OPEN', index: true },
    isPublic: { type: Boolean, default: true },
}, { collection: constants_1.JOB_COLLECTION, timestamps: true });
const candidateSch = new mongoose_1.Schema({
    jobId: { type: String, required: true, index: true },
    jobTitle: { type: String, required: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: '', trim: true },
    resumeFileId: { type: String, default: null },
    resumeUrl: { type: String, default: null },
    source: {
        type: String,
        enum: ['CAREERS', 'REFERRAL', 'LINKEDIN', 'AGENCY', 'DIRECT'],
        default: 'CAREERS',
    },
    referredByEmployeeId: { type: String, default: null },
    referredByName: { type: String, default: null },
    stage: {
        type: String,
        enum: ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'],
        default: 'APPLIED',
        index: true,
    },
    notes: { type: String, default: '' },
    offerSalaryCtc: { type: Number, default: null },
    interviews: {
        type: [
            {
                roundName: { type: String, required: true },
                scheduledAt: { type: String, required: true },
                interviewerName: { type: String, required: true },
                rating: { type: Number, default: null },
                feedback: { type: String, default: '' },
                status: { type: String, enum: ['SCHEDULED', 'COMPLETED'], default: 'SCHEDULED' },
            },
        ],
        default: [],
    },
}, { collection: constants_1.CANDIDATE_COLLECTION, timestamps: true });
exports.jobOpeningSchema = { model: constants_1.JOB_MODEL, schema: jobSch };
exports.candidateSchema = { model: constants_1.CANDIDATE_MODEL, schema: candidateSch };
//# sourceMappingURL=schema.js.map