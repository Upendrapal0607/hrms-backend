"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginUser = loginUser;
exports.refreshSession = refreshSession;
exports.logoutUser = logoutUser;
exports.getProfileByUserId = getProfileByUserId;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../../../core/config");
const roles_1 = require("../../../core/constants/roles");
const appError_1 = require("../../../core/errors/appError");
const password_1 = require("../../../utils/password");
const service_1 = require("../../audit/service");
const service_2 = require("../../user/service");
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
async function issueTokens(user) {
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
    await (0, service_2.updateRefreshToken)(String(user._id), refreshHash);
    return { accessToken, refreshToken };
}
async function loginUser(identifier, password) {
    const user = await (0, service_2.findByIdentifier)(identifier);
    if (!user) {
        throw new appError_1.UnauthorizedError('Invalid employee ID/email or password');
    }
    if (!user.isActive) {
        throw new appError_1.UnauthorizedError('Your account is inactive. Contact your HR admin.');
    }
    const valid = await (0, password_1.verifyPassword)(password, user.passwordHash);
    if (!valid) {
        throw new appError_1.UnauthorizedError('Invalid employee ID/email or password');
    }
    const tokens = await issueTokens(user);
    await (0, service_2.touchLastLogin)(String(user._id));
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
}
async function refreshSession(refreshToken) {
    const cfg = (0, config_1.getConfig)();
    let payload;
    try {
        payload = jsonwebtoken_1.default.verify(refreshToken, cfg.JWT_REFRESH_SECRET);
    }
    catch {
        throw new appError_1.UnauthorizedError('Invalid or expired refresh token');
    }
    const user = await (0, service_2.findById)(payload.sub);
    if (!user || !user.isActive || !user.refreshTokenHash) {
        throw new appError_1.UnauthorizedError('Session revoked or inactive');
    }
    const matches = await (0, password_1.verifyPassword)(refreshToken, user.refreshTokenHash);
    if (!matches) {
        throw new appError_1.UnauthorizedError('Refresh token mismatch');
    }
    const tokens = await issueTokens(user);
    return {
        user: toPublicUser(user),
        ...tokens,
    };
}
async function logoutUser(userId) {
    await (0, service_2.updateRefreshToken)(userId, null);
    return { ok: true };
}
async function getProfileByUserId(userId) {
    const user = await (0, service_2.findById)(userId);
    if (!user || !user.isActive) {
        throw new appError_1.UnauthorizedError('Account inactive');
    }
    return toPublicUser(user);
}
//# sourceMappingURL=index.js.map