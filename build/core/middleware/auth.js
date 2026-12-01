"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateJwt = authenticateJwt;
exports.requireRoles = requireRoles;
exports.requireManager = requireManager;
exports.requireHiringManager = requireHiringManager;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../config");
const database_1 = require("../database");
const appError_1 = require("../errors/appError");
const constants_1 = require("../../modules/user/constants");
async function authenticateJwt(req, _res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new appError_1.UnauthorizedError('Missing or invalid authorization header');
        }
        const token = authHeader.slice('Bearer '.length).trim();
        const cfg = (0, config_1.getConfig)();
        let payload;
        try {
            payload = jsonwebtoken_1.default.verify(token, cfg.JWT_ACCESS_SECRET);
        }
        catch {
            throw new appError_1.UnauthorizedError('Invalid or expired access token');
        }
        const UserModel = (0, database_1.getModel)(constants_1.MODEL);
        const user = await UserModel.findById(payload.sub).lean();
        if (!user || !user.isActive) {
            throw new appError_1.UnauthorizedError('Account is inactive or no longer exists');
        }
        req.user = {
            userId: String(user._id),
            email: user.email,
            employeeCode: user.employeeCode ?? null,
            fullName: user.fullName,
            loginRole: user.loginRole,
            isManager: Boolean(user.isManager),
            isHiringManager: Boolean(user.isHiringManager),
            hasEmployeeProfile: Boolean(user.hasEmployeeProfile),
        };
        next();
    }
    catch (err) {
        next(err);
    }
}
function requireRoles(...roles) {
    return (req, _res, next) => {
        if (!req.user) {
            return next(new appError_1.UnauthorizedError());
        }
        if (!roles.includes(req.user.loginRole)) {
            return next(new appError_1.ForbiddenError(`Role "${req.user.loginRole}" is not authorized to access this resource`));
        }
        next();
    };
}
function requireManager(req, _res, next) {
    if (!req.user) {
        return next(new appError_1.UnauthorizedError());
    }
    if (!req.user.isManager) {
        return next(new appError_1.ForbiddenError('Manager access required'));
    }
    next();
}
function requireHiringManager(req, _res, next) {
    if (!req.user) {
        return next(new appError_1.UnauthorizedError());
    }
    if (!req.user.isHiringManager) {
        return next(new appError_1.ForbiddenError('Hiring manager or interviewer access required'));
    }
    next();
}
//# sourceMappingURL=auth.js.map