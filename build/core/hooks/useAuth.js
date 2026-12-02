"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAuth = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const core_1 = require("../../lib/core");
const constants_1 = require("../../modules/user/constants");
const config_1 = require("../config");
const withJwtAuth = async (func, props) => {
    const authHeader = props.request.headers['authorization'];
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
        throw new core_1.NotAuthenticatedError('Missing or invalid authorization header', {
            cause: 'jwt-missing',
            key: 'backend.auth.user-not-authenticated',
        });
    }
    const token = authHeader.slice('Bearer '.length).trim();
    const cfg = (0, config_1.getConfig)();
    let decoded;
    try {
        decoded = jsonwebtoken_1.default.verify(token, cfg.JWT_ACCESS_SECRET);
    }
    catch (err) {
        throw new core_1.NotAuthenticatedError('Invalid or expired access token', {
            cause: err,
            key: 'backend.auth.jwt-invalid',
        });
    }
    const db = props.services.db;
    const [err, user] = await db.findById(constants_1.MODEL, decoded.sub);
    if (err) {
        throw new core_1.InternalServerError('Failed to fetch authenticated user', {
            cause: err,
            key: 'backend.auth.db-failure',
        });
    }
    if (!user || !user.isActive) {
        throw new core_1.NotAuthenticatedError('Account is inactive or no longer exists', {
            cause: 'inactive-user',
            key: 'backend.auth.user-inactive',
        });
    }
    const authUser = {
        userId: String(user._id),
        email: user.email,
        employeeCode: user.employeeCode ?? null,
        fullName: user.fullName,
        loginRole: user.loginRole,
        isManager: Boolean(user.isManager),
        isHiringManager: Boolean(user.isHiringManager),
        hasEmployeeProfile: Boolean(user.hasEmployeeProfile),
    };
    return await func({
        ...props,
        args: {
            ...props.args,
            user: authUser,
        },
    });
};
const useAuth = () => 
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(func) => (props) => withJwtAuth(func, props);
exports.useAuth = useAuth;
//# sourceMappingURL=useAuth.js.map