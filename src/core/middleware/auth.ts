import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { getConfig } from '../config';
import { LoginRole } from '../constants/roles';
import { getModel } from '../database';
import { ForbiddenError, UnauthorizedError } from '../errors/appError';
import { MODEL as USER_MODEL } from '../../modules/user/constants';
import { UserDocument } from '../../modules/user/types';

export interface AuthenticatedUser {
    userId: string;
    email: string;
    employeeCode: string | null;
    fullName: string;
    loginRole: LoginRole;
    isManager: boolean;
    isHiringManager: boolean;
    hasEmployeeProfile: boolean;
}

declare global {
    namespace Express {
        interface Request {
            user?: AuthenticatedUser;
        }
    }
}

export interface JwtPayload {
    sub: string;
    email: string;
    loginRole: LoginRole;
}

export async function authenticateJwt(req: Request, _res: Response, next: NextFunction): Promise<void> {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new UnauthorizedError('Missing or invalid authorization header');
        }

        const token = authHeader.slice('Bearer '.length).trim();
        const cfg = getConfig();
        let payload: JwtPayload;
        try {
            payload = jwt.verify(token, cfg.JWT_ACCESS_SECRET) as JwtPayload;
        } catch {
            throw new UnauthorizedError('Invalid or expired access token');
        }

        const UserModel = getModel<UserDocument>(USER_MODEL);
        const user = await UserModel.findById(payload.sub).lean();
        if (!user || !user.isActive) {
            throw new UnauthorizedError('Account is inactive or no longer exists');
        }

        req.user = {
            userId: String(user._id),
            email: user.email,
            employeeCode: user.employeeCode ?? null,
            fullName: user.fullName,
            loginRole: user.loginRole as LoginRole,
            isManager: Boolean(user.isManager),
            isHiringManager: Boolean(user.isHiringManager),
            hasEmployeeProfile: Boolean(user.hasEmployeeProfile),
        };
        next();
    } catch (err) {
        next(err);
    }
}

export function requireRoles(...roles: LoginRole[]) {
    return (req: Request, _res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new UnauthorizedError());
        }
        if (!roles.includes(req.user.loginRole)) {
            return next(new ForbiddenError(`Role "${req.user.loginRole}" is not authorized to access this resource`));
        }
        next();
    };
}

export function requireManager(req: Request, _res: Response, next: NextFunction): void {
    if (!req.user) {
        return next(new UnauthorizedError());
    }
    if (!req.user.isManager) {
        return next(new ForbiddenError('Manager access required'));
    }
    next();
}

export function requireHiringManager(req: Request, _res: Response, next: NextFunction): void {
    if (!req.user) {
        return next(new UnauthorizedError());
    }
    if (!req.user.isHiringManager) {
        return next(new ForbiddenError('Hiring manager or interviewer access required'));
    }
    next();
}
