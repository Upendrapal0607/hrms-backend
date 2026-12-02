"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalServerError = exports.RateLimitError = exports.ConflictError = exports.NotFoundError = exports.ForbiddenError = exports.NotAuthorizedError = exports.NotAuthenticatedError = exports.BadRequestError = exports.LumoError = void 0;
const radash_1 = require("radash");
class LumoError extends Error {
    metadata;
    key;
    status = 500;
    cause;
    constructor(message, metadata) {
        super(message);
        this.name = new.target.name;
        this.cause = metadata.cause;
        this.key = metadata.key;
        this.metadata = (0, radash_1.omit)(metadata, ['cause', 'key']);
    }
}
exports.LumoError = LumoError;
class BadRequestError extends LumoError {
    status = 400;
}
exports.BadRequestError = BadRequestError;
class NotAuthenticatedError extends LumoError {
    status = 401;
}
exports.NotAuthenticatedError = NotAuthenticatedError;
class NotAuthorizedError extends LumoError {
    status = 403;
}
exports.NotAuthorizedError = NotAuthorizedError;
class ForbiddenError extends LumoError {
    status = 403;
}
exports.ForbiddenError = ForbiddenError;
class NotFoundError extends LumoError {
    status = 404;
}
exports.NotFoundError = NotFoundError;
class ConflictError extends LumoError {
    status = 409;
}
exports.ConflictError = ConflictError;
class RateLimitError extends LumoError {
    status = 429;
}
exports.RateLimitError = RateLimitError;
class InternalServerError extends LumoError {
    status = 500;
}
exports.InternalServerError = InternalServerError;
//# sourceMappingURL=error.js.map