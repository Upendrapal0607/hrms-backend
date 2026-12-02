import { omit } from 'radash';

export class LumoError extends Error {
    metadata: Record<string, unknown>;
    key: string;
    status = 500;
    override cause?: unknown;

    constructor(message: string, metadata: { key: string; cause?: unknown; [k: string]: unknown }) {
        super(message);
        this.name = new.target.name;
        this.cause = metadata.cause;
        this.key = metadata.key;
        this.metadata = omit(metadata, ['cause', 'key']);
    }
}

export class BadRequestError extends LumoError {
    override status = 400;
}

export class NotAuthenticatedError extends LumoError {
    override status = 401;
}

export class NotAuthorizedError extends LumoError {
    override status = 403;
}

export class ForbiddenError extends LumoError {
    override status = 403;
}

export class NotFoundError extends LumoError {
    override status = 404;
}

export class ConflictError extends LumoError {
    override status = 409;
}

export class RateLimitError extends LumoError {
    override status = 429;
}

export class InternalServerError extends LumoError {
    override status = 500;
}
