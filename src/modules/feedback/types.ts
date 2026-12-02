import { Document } from 'mongoose';
import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export type FeedbackType = 'PRAISE' | 'CONSTRUCTIVE' | 'PEER';
export type FeedbackVisibility = 'PUBLIC' | 'PRIVATE_TO_RECIPIENT' | 'MANAGER_ONLY';

export interface FeedbackDocument extends Document {
    authorUserId: string;
    authorEmployeeId: string | null;
    authorName: string;
    recipientEmployeeId: string;
    recipientUserId: string | null;
    recipientName: string;
    recipientDepartment: string;
    type: FeedbackType;
    visibility: FeedbackVisibility;
    badge: string | null;
    message: string;
    tags: string[];
    likes: string[];
    createdAt: Date;
    updatedAt: Date;
}

export interface ListFeedbackArgs {
    user: AuthContextUser;
    tab?: 'wall' | 'received' | 'given' | 'all';
    type?: FeedbackType;
    search?: string;
    page?: number;
    limit?: number;
}

export interface CreateFeedbackArgs {
    user: AuthContextUser;
    recipientEmployeeId: string;
    type: FeedbackType;
    visibility: FeedbackVisibility;
    badge?: string | null;
    message: string;
    tags?: string[];
}

export interface FeedbackIdArgs {
    user: AuthContextUser;
    id: string;
}

export interface FeedbackServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    feedbackSrv: {
        listFeedback: (
            p: Props<ListFeedbackArgs, FeedbackServices>,
        ) => Promise<{ items: unknown[]; meta: { page: number; limit: number; total: number } }>;
        createFeedback: (p: Props<CreateFeedbackArgs, FeedbackServices>) => Promise<unknown>;
        toggleFeedbackLike: (p: Props<FeedbackIdArgs, FeedbackServices>) => Promise<unknown>;
        deleteFeedback: (p: Props<FeedbackIdArgs, FeedbackServices>) => Promise<{ deleted: boolean }>;
    };
}
