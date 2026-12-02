import { Schema } from 'mongoose';
import { AI_CONFIG_COLLECTION, AI_CONFIG_MODEL, AI_LOG_COLLECTION, AI_LOG_MODEL } from './constants';
import { AiConfigDocument, AiLogDocument } from './types';

const aiConfigSch = new Schema<AiConfigDocument>(
    {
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
    },
    { collection: AI_CONFIG_COLLECTION, timestamps: true },
);

const aiLogSch = new Schema<AiLogDocument>(
    {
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
    },
    { collection: AI_LOG_COLLECTION, timestamps: true },
);

export const aiConfigSchema = { model: AI_CONFIG_MODEL, schema: aiConfigSch };
export const aiLogSchema = { model: AI_LOG_MODEL, schema: aiLogSch };
