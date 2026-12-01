"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refreshBodySchema = exports.loginBodySchema = void 0;
const zod_1 = require("zod");
exports.loginBodySchema = zod_1.z.object({
    identifier: zod_1.z.string().trim().min(1, 'Enter your employee ID or email.'),
    password: zod_1.z.string().min(1, 'Enter your password.'),
});
exports.refreshBodySchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1, 'Refresh token is required'),
});
//# sourceMappingURL=constants.js.map