import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export type AiProviderType = 'BUILTIN_RULE_ENGINE' | 'OPENAI' | 'ANTHROPIC' | 'GEMINI' | 'OLLAMA';

export interface AiConfigDocument extends Document {
    singletonKey: string;
    enabled: boolean;
    provider: AiProviderType;
    modelName: string;
    baseUrl: string | null;
    apiKeyEncrypted: string | null;
    updatedByName: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface AiLogDocument extends Document {
    userId: string;
    userRole: string;
    feature: 'ASSISTANT' | 'CANDIDATE_SCREEN' | 'INSIGHTS';
    provider: AiProviderType;
    promptSummary: string;
    latencyMs: number;
    createdAt: Date;
}

export interface AiBaseArgs {
    user: AuthContextUser;
}

export interface UpdateAiConfigArgs extends AiBaseArgs {
    enabled: boolean;
    provider: AiProviderType;
    modelName: string;
    baseUrl?: string | null;
    apiKey?: string | null;
}

export interface AssistantQueryArgs extends AiBaseArgs {
    prompt: string;
}

export interface ScreenCandidateArgs extends AiBaseArgs {
    candidateId: string;
}

export interface AiServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    aiSrv: {
        getConfig: (p: Props<AiBaseArgs, AiServices>) => Promise<unknown>;
        updateConfig: (p: Props<UpdateAiConfigArgs, AiServices>) => Promise<unknown>;
        askAssistant: (p: Props<AssistantQueryArgs, AiServices>) => Promise<unknown>;
        screenCandidate: (p: Props<ScreenCandidateArgs, AiServices>) => Promise<unknown>;
        getInsights: (p: Props<AiBaseArgs, AiServices>) => Promise<unknown>;
    };
}
