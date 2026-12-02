import jwt from 'jsonwebtoken';
import { InternalServerError, NextFunc, NotAuthenticatedError, Props } from '../../lib/core';
import { MODEL as USER_MODEL } from '../../modules/user/constants';
import { UserDocument } from '../../modules/user/types';
import { getConfig } from '../config';
import { LoginRole } from '../constants/roles';
import { MongoClient } from '../database/client';

export interface AuthContextUser {
    userId: string;
    email: string;
    employeeCode: string | null;
    fullName: string;
    loginRole: LoginRole;
    isManager: boolean;
    isHiringManager: boolean;
    hasEmployeeProfile: boolean;
}

export interface JwtPayload {
    sub: string;
    email: string;
    loginRole: LoginRole;
}

const withJwtAuth = async (func: NextFunc, props: Props) => {
    const authHeader = props.request.headers['authorization'];
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
        throw new NotAuthenticatedError('Missing or invalid authorization header', {
            cause: 'jwt-missing',
            key: 'backend.auth.user-not-authenticated',
        });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    const cfg = getConfig();
    let decoded: JwtPayload;
    try {
        decoded = jwt.verify(token, cfg.JWT_ACCESS_SECRET) as JwtPayload;
    } catch (err) {
        throw new NotAuthenticatedError('Invalid or expired access token', {
            cause: err,
            key: 'backend.auth.jwt-invalid',
        });
    }

    const db = props.services.db as MongoClient;
    const [err, user] = await db.findById<UserDocument>(USER_MODEL, decoded.sub);
    if (err) {
        throw new InternalServerError('Failed to fetch authenticated user', {
            cause: err,
            key: 'backend.auth.db-failure',
        });
    }
    if (!user || !user.isActive) {
        throw new NotAuthenticatedError('Account is inactive or no longer exists', {
            cause: 'inactive-user',
            key: 'backend.auth.user-inactive',
        });
    }

    const authUser: AuthContextUser = {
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

export const useAuth =
    () =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (func: NextFunc<Props<any, any>>): NextFunc =>
    (props: Props) =>
        withJwtAuth(func as NextFunc, props);
