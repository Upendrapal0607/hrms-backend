"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const appError_1 = require("../errors/appError");
function validate(schema, source = 'body') {
    return (req, _res, next) => {
        const result = schema.safeParse(req[source]);
        if (!result.success) {
            const messages = result.error.issues.map((i) => i.message);
            return next(new appError_1.BadRequestError(messages.join('; '), result.error.issues));
        }
        req[source] = result.data;
        next();
    };
}
//# sourceMappingURL=validate.js.map