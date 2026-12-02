"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.useJsonArrayBody = exports.useJsonBody = exports.withJsonBody = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const radash_1 = require("radash");
const zod_1 = __importDefault(require("zod"));
const core_1 = require("../../core");
const isZodError = (e) => typeof e === 'object' && e !== null && 'issues' in e && (0, radash_1.isArray)(e.issues);
const normalizeArrayFields = (body) => {
    if (!body || typeof body !== 'object') {
        return body;
    }
    for (const key in body) {
        const value = body[key];
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            const keys = Object.keys(value);
            if (keys.length > 0 && keys.every((k) => /^\d+$/.test(k))) {
                body[key] = Object.values(value);
            }
        }
    }
    return body;
};
const withJsonBody = async (func, name, model, props) => {
    const normalizedBody = normalizeArrayFields(props.request.body);
    const [zerr, args] = await (0, radash_1.tryit)(model.parseAsync)(normalizedBody);
    if (zerr) {
        if (!isZodError(zerr)) {
            throw new core_1.BadRequestError(`Json body validation failed: ${zerr.message}`, {
                key: 'err.json-body.parsing',
                cause: zerr,
            });
        }
        throw new core_1.BadRequestError('Json body validation failed: ' +
            zerr.issues.map((e) => `${e.path.join('.')}: ${e.message.toLowerCase()}`).join(', '), {
            key: 'err.json-body.failed',
            cause: zerr,
        });
    }
    return await func({
        ...props,
        args: {
            ...props.args,
            ...(name ? { [name]: args } : args),
        },
    });
};
exports.withJsonBody = withJsonBody;
const useJsonBody = (shapeMaker) => (func) => {
    const model = (0, radash_1.isFunction)(shapeMaker) ? zod_1.default.object(shapeMaker(zod_1.default)) : shapeMaker;
    return (props) => (0, exports.withJsonBody)(func, undefined, model, props);
};
exports.useJsonBody = useJsonBody;
const useJsonArrayBody = (name, shapeMaker) => (func) => {
    const model = (0, radash_1.isFunction)(shapeMaker) ? zod_1.default.array(shapeMaker(zod_1.default)) : shapeMaker;
    return (props) => (0, exports.withJsonBody)(func, name, model, props);
};
exports.useJsonArrayBody = useJsonArrayBody;
//# sourceMappingURL=useJsonBody.js.map