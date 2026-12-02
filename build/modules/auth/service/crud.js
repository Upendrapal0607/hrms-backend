"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = exports.logoutUser = exports.refreshSession = exports.loginUser = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../../../core/config");
const roles_1 = require("../../../core/constants/roles");
const core_1 = require("../../../lib/core");
const password_1 = require("../../../utils/password");
const service_1 = require("../../audit/service");
const constants_1 = require("../../user/constants");
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function toPublicUser(user) {
    return {
        id: String(user._id),
        email: user.email,
        employeeCode: user.employeeCode ?? null,
        fullName: user.fullName,
        department: user.department ?? null,
        designation: user.designation ?? null,
        loginRole: user.loginRole,
        isManager: Boolean(user.isManager),
        isHiringManager: Boolean(user.isHiringManager),
        hasEmployeeProfile: Boolean(user.hasEmployeeProfile),
        defaultRoute: (0, roles_1.isAdminPortalRole)(user.loginRole) ? '/hr/admin' : '/hr/employee',
    };
}
async function issueTokens(services, user) {
    const cfg = (0, config_1.getConfig)();
    const payload = {
        sub: String(user._id),
        email: user.email,
        loginRole: user.loginRole,
    };
    const accessToken = jsonwebtoken_1.default.sign(payload, cfg.JWT_ACCESS_SECRET, {
        expiresIn: cfg.JWT_ACCESS_TTL,
    });
    const refreshToken = jsonwebtoken_1.default.sign(payload, cfg.JWT_REFRESH_SECRET, {
        expiresIn: cfg.JWT_REFRESH_TTL,
    });
    const refreshHash = await (0, password_1.hashPassword)(refreshToken);
    const [err] = await services.db.updateOne(constants_1.MODEL, { _id: user._id }, { $set: { refreshTokenHash: refreshHash } });
    if (err) {
        throw new core_1.InternalServerError('Failed to persist session token', {
            cause: err,
            key: 'backend.auth.token-persist-error',
        });
    }
    return { accessToken, refreshToken };
}
const loginUser = async ({ services, args }) => {
    const trimmed = args.identifier.trim();
    const emailCandidate = trimmed.toLowerCase();
    const codeRegex = new RegExp(`^${escapeRegex(trimmed)}$`, 'i');
    const [err, user] = await services.db.findOne(constants_1.MODEL, {
        $or: [{ email: emailCandidate }, { employeeCode: codeRegex }],
    });
    if (err) {
        throw new core_1.InternalServerError('Database error during login', {
            cause: err,
            key: 'backend.auth.login.db-error',
        });
    }
    if (!user) {
        throw new core_1.NotAuthenticatedError('Invalid employee ID/email or password', {
            cause: 'user-not-found',
            key: 'backend.auth.invalid-credentials',
        });
    }
    if (!user.isActive) {
        throw new core_1.NotAuthenticatedError('Your account is inactive. Contact your HR admin.', {
            cause: 'user-inactive',
            key: 'backend.auth.user-inactive',
        });
    }
    const valid = await (0, password_1.verifyPassword)(args.password, user.passwordHash);
    if (!valid) {
        throw new core_1.NotAuthenticatedError('Invalid employee ID/email or password', {
            cause: 'password-mismatch',
            key: 'backend.auth.invalid-credentials',
        });
    }
    const tokens = await issueTokens(services, user);
    await services.db.updateOne(constants_1.MODEL, { _id: user._id }, { $set: { lastLoginAt: new Date() } });
    await (0, service_1.recordAudit)({
        actorUserId: String(user._id),
        actorLabel: user.employeeCode ? `${user.fullName} (${user.employeeCode})` : user.email,
        area: 'auth',
        action: 'auth.login',
        targetType: 'user',
        targetId: String(user._id),
        summary: `Signed in as ${user.loginRole}`,
    });
    return {
        user: toPublicUser(user),
        ...tokens,
    };
};
exports.loginUser = loginUser;
const refreshSession = async ({ services, args, }) => {
    const cfg = (0, config_1.getConfig)();
    let payload;
    try {
        payload = jsonwebtoken_1.default.verify(args.refreshToken, cfg.JWT_REFRESH_SECRET);
    }
    catch {
        throw new core_1.NotAuthenticatedError('Invalid or expired refresh token', {
            cause: 'refresh-jwt-invalid',
            key: 'backend.auth.refresh-invalid',
        });
    }
    const [err, user] = await services.db.findById(constants_1.MODEL, payload.sub);
    if (err) {
        throw new core_1.InternalServerError('Database error during token refresh', {
            cause: err,
            key: 'backend.auth.refresh.db-error',
        });
    }
    if (!user || !user.isActive || !user.refreshTokenHash) {
        throw new core_1.NotAuthenticatedError('Session revoked or inactive', {
            cause: 'session-revoked',
            key: 'backend.auth.session-revoked',
        });
    }
    const matches = await (0, password_1.verifyPassword)(args.refreshToken, user.refreshTokenHash);
    if (!matches) {
        throw new core_1.NotAuthenticatedError('Refresh token mismatch', {
            cause: 'refresh-mismatch',
            key: 'backend.auth.refresh-mismatch',
        });
    }
    const tokens = await issueTokens(services, user);
    return {
        user: toPublicUser(user),
        ...tokens,
    };
};
exports.refreshSession = refreshSession;
const logoutUser = async ({ services, args }) => {
    const [err] = await services.db.updateOne(constants_1.MODEL, { _id: args.user.userId }, { $set: { refreshTokenHash: null } });
    if (err) {
        throw new core_1.InternalServerError('Failed to clear session token', {
            cause: err,
            key: 'backend.auth.logout.db-error',
        });
    }
    return { ok: true };
};
exports.logoutUser = logoutUser;
const getProfile = async ({ services, args }) => {
    const [err, user] = await services.db.findById(constants_1.MODEL, args.user.userId);
    if (err) {
        throw new core_1.InternalServerError('Failed to load profile', {
            cause: err,
            key: 'backend.auth.profile.db-error',
        });
    }
    if (!user || !user.isActive) {
        throw new core_1.NotAuthenticatedError('Account inactive', {
            cause: 'user-inactive',
            key: 'backend.auth.user-inactive',
        });
    }
    return toPublicUser(user);
};
exports.getProfile = getProfile;
//# sourceMappingURL=crud.js.map