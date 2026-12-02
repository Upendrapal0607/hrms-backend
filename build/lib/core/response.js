"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.response = exports.responseFromError = exports.responseFromResult = exports.defaultResponse = exports.isResponse = void 0;
exports.res = res;
exports.binaryRes = binaryRes;
const radash_1 = require("radash");
const appError_1 = require("../../core/errors/appError");
const error_1 = require("./error");
const isResponse = (value) => {
    return typeof value === 'object' && value !== null && value.type === '@response';
};
exports.isResponse = isResponse;
exports.defaultResponse = {
    type: '@response',
    status: 200,
    headers: {},
    body: {
        statusCode: 200,
        success: true,
    },
};
const responseFromResult = (result) => {
    if ((0, exports.isResponse)(result)) {
        return result;
    }
    if (result === null || result === undefined) {
        return exports.defaultResponse;
    }
    return {
        ...exports.defaultResponse,
        body: {
            statusCode: 200,
            success: true,
            ...result,
        },
    };
};
exports.responseFromResult = responseFromResult;
const responseFromError = (error) => {
    if ((0, exports.isResponse)(error)) {
        return error;
    }
    const build = (status, message, key, details) => ({
        ...exports.defaultResponse,
        status,
        body: {
            statusCode: status,
            success: false,
            message,
            code: key,
            error: { message, key },
            ...(details ? { details } : {}),
        },
    });
    if (error instanceof error_1.LumoError) {
        return build(error.status, error.message, error.key, error.metadata);
    }
    if (error instanceof appError_1.AppError) {
        return build(error.statusCode, error.message, error.code, error.details);
    }
    if (error instanceof Error) {
        return build(500, error.message || 'Internal Server Error', 'internal_error');
    }
    return build(500, 'Unknown Error', 'unknown_error');
};
exports.responseFromError = responseFromError;
const response = (error, result) => {
    return error ? (0, exports.responseFromError)(error) : (0, exports.responseFromResult)(result);
};
exports.response = response;
function res(statusOrBody = {}, bodyArg) {
    const status = (0, radash_1.isNumber)(statusOrBody) ? statusOrBody : 200;
    const body = (0, radash_1.isNumber)(statusOrBody) ? bodyArg || {} : statusOrBody;
    return {
        ...exports.defaultResponse,
        status,
        body: {
            statusCode: status,
            success: status < 400,
            ...body,
        },
    };
}
function binaryRes(payload, status = 200) {
    return {
        type: '@response',
        status,
        headers: {
            'Content-Type': payload.contentType,
            'Content-Disposition': `attachment; filename="${payload.filename}"`,
        },
        body: {},
        binary: payload,
    };
}
//# sourceMappingURL=response.js.map