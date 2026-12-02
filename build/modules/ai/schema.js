"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiLogSchema = exports.aiConfigSchema = void 0;
const mongoose_1 = require("mongoose");
const constants_1 = require("./constants");
const aiConfigSch = new mongoose_1.Schema({
    singletonKey: { type: String, required: true, unique: true, default: 'default' },
    enabled: { type: Boolean, default: true },
    provider: {
        type: String,
        enum: ['BUILTIN_RULE_ENGINE', 'OPENAI', 'ANTHROPIC', 'GEMINI', 'OLLAMA'],
        default: 'BUILTIN_RULE_ENGINE',
    },
    modelName: { type: String, default: 'workdoo-grounded-v1' },
    baseUrl: { type: String, default: null },
    apiKeyEncrypted: { type: String, default: null },
    updatedByName: { type: String, default: 'System' },
}, { collection: constants_1.AI_CONFIG_COLLECTION, timestamps: true });
const aiLogSch = new mongoose_1.Schema({
    userId: { type: String, required: true, index: true },
    userRole: { type: String, required: true },
    feature: {
        type: String,
        enum: ['ASSISTANT', 'CANDIDATE_SCREEN', 'INSIGHTS'],
        required: true,
    },
    provider: {
        type: String,
        enum: ['BUILTIN_RULE_ENGINE', 'OPENAI', 'ANTHROPIC', 'GEMINI', 'OLLAMA'],
        required: true,
    },
    promptSummary: { type: String, required: true },
    latencyMs: { type: Number, default: 0 },
}, { collection: constants_1.AI_LOG_COLLECTION, timestamps: true });
exports.aiConfigSchema = { model: constants_1.AI_CONFIG_MODEL, schema: aiConfigSch };
exports.aiLogSchema = { model: constants_1.AI_LOG_MODEL, schema: aiLogSch };
//# sourceMappingURL=schema.js.map