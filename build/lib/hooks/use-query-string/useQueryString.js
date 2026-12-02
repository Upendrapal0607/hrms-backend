"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.useQueryString = exports.withQueryString = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const radash_1 = require("radash");
const zod_1 = __importDefault(require("zod"));
const core_1 = require("../../core");
const isZodError = (e) => typeof e === 'object' && e !== null && 'issues' in e && (0, radash_1.isArray)(e.issues);
const withQueryString = async (func, model, props) => {
    const [zerr, args] = await (0, radash_1.tryit)(model.parseAsync)(props.request.query);
    if (zerr) {
        if (!isZodError(zerr)) {
            throw new core_1.BadRequestError(`Query string validation failed: ${zerr.message}`, {
                key: 'err.query-string.parsing',
                cause: zerr,
            });
        }
        throw new core_1.BadRequestError('Query string validation failed: ' +
            zerr.issues.map((e) => `${e.path.join('.')}: ${e.message.toLowerCase()}`).join(', '), {
            key: 'err.query-string.failed',
            cause: zerr,
        });
    }
    return await func({
        ...props,
        args: {
            ...props.args,
            ...args,
        },
    });
};
exports.withQueryString = withQueryString;
const useQueryString = (shapeMaker) => (func) => {
    const model = (0, radash_1.isFunction)(shapeMaker) ? zod_1.default.object(shapeMaker(zod_1.default)) : shapeMaker;
    return (props) => (0, exports.withQueryString)(func, model, props);
};
exports.useQueryString = useQueryString;
//# sourceMappingURL=useQueryString.js.map