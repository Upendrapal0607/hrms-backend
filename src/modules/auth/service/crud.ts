import jwt, { SignOptions } from 'jsonwebtoken';
import { getConfig } from '../../../core/config';
import { isAdminPortalRole } from '../../../core/constants/roles';
import { JwtPayload } from '../../../core/hooks';
import { InternalServerError, NotAuthenticatedError, Props } from '../../../lib/core';
import { hashPassword, verifyPassword } from '../../../utils/password';
import { recordAudit } from '../../audit/service';
import { MODEL as USER_MODEL } from '../../user/constants';
import { UserDocument } from '../../user/types';
import { AuthBaseArgs, AuthServices, AuthTokenResponse, LoginArgs, PublicUserDto, RefreshArgs } from '../types';

function escapeRegex(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toPublicUser(user: UserDocument): PublicUserDto {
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
        defaultRoute: isAdminPortalRole(user.loginRole) ? '/hr/admin' : '/hr/employee',
    };
}

async function issueTokens(
    services: AuthServices,
    user: UserDocument,
): Promise<{ accessToken: string; refreshToken: string }> {
    const cfg = getConfig();
    const payload: JwtPayload = {
        sub: String(user._id),
        email: user.email,
        loginRole: user.loginRole,
    };

    const accessToken = jwt.sign(payload, cfg.JWT_ACCESS_SECRET, {
        expiresIn: cfg.JWT_ACCESS_TTL as SignOptions['expiresIn'],
    });
    const refreshToken = jwt.sign(payload, cfg.JWT_REFRESH_SECRET, {
        expiresIn: cfg.JWT_REFRESH_TTL as SignOptions['expiresIn'],
    });

    const refreshHash = await hashPassword(refreshToken);
    const [err] = await services.db.updateOne(
        USER_MODEL,
        { _id: user._id },
        { $set: { refreshTokenHash: refreshHash } },
    );
    if (err) {
        throw new InternalServerError('Failed to persist session token', {
            cause: err,
            key: 'backend.auth.token-persist-error',
        });
    }

    return { accessToken, refreshToken };
}

export const loginUser = async ({ services, args }: Props<LoginArgs, AuthServices>): Promise<AuthTokenResponse> => {
    const trimmed = args.identifier.trim();
    const emailCandidate = trimmed.toLowerCase();
    const codeRegex = new RegExp(`^${escapeRegex(trimmed)}$`, 'i');

    const [err, user] = await services.db.findOne<UserDocument>(USER_MODEL, {
        $or: [{ email: emailCandidate }, { employeeCode: codeRegex }],
    });
    if (err) {
        throw new InternalServerError('Database error during login', {
            cause: err,
            key: 'backend.auth.login.db-error',
        });
    }
    if (!user) {
        throw new NotAuthenticatedError('Invalid employee ID/email or password', {
            cause: 'user-not-found',
            key: 'backend.auth.invalid-credentials',
        });
    }
    if (!user.isActive) {
        throw new NotAuthenticatedError('Your account is inactive. Contact your HR admin.', {
            cause: 'user-inactive',
            key: 'backend.auth.user-inactive',
        });
    }

    const valid = await verifyPassword(args.password, user.passwordHash);
    if (!valid) {
        throw new NotAuthenticatedError('Invalid employee ID/email or password', {
            cause: 'password-mismatch',
            key: 'backend.auth.invalid-credentials',
        });
    }

    const tokens = await issueTokens(services, user);
    await services.db.updateOne(USER_MODEL, { _id: user._id }, { $set: { lastLoginAt: new Date() } });

    await recordAudit({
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

export const refreshSession = async ({
    services,
    args,
}: Props<RefreshArgs, AuthServices>): Promise<AuthTokenResponse> => {
    const cfg = getConfig();
    let payload: JwtPayload;
    try {
        payload = jwt.verify(args.refreshToken, cfg.JWT_REFRESH_SECRET) as JwtPayload;
    } catch {
        throw new NotAuthenticatedError('Invalid or expired refresh token', {
            cause: 'refresh-jwt-invalid',
            key: 'backend.auth.refresh-invalid',
        });
    }

    const [err, user] = await services.db.findById<UserDocument>(USER_MODEL, payload.sub);
    if (err) {
        throw new InternalServerError('Database error during token refresh', {
            cause: err,
            key: 'backend.auth.refresh.db-error',
        });
    }
    if (!user || !user.isActive || !user.refreshTokenHash) {
        throw new NotAuthenticatedError('Session revoked or inactive', {
            cause: 'session-revoked',
            key: 'backend.auth.session-revoked',
        });
    }

    const matches = await verifyPassword(args.refreshToken, user.refreshTokenHash);
    if (!matches) {
        throw new NotAuthenticatedError('Refresh token mismatch', {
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

export const logoutUser = async ({ services, args }: Props<AuthBaseArgs, AuthServices>): Promise<{ ok: boolean }> => {
    const [err] = await services.db.updateOne(
        USER_MODEL,
        { _id: args.user.userId },
        { $set: { refreshTokenHash: null } },
    );
    if (err) {
        throw new InternalServerError('Failed to clear session token', {
            cause: err,
            key: 'backend.auth.logout.db-error',
        });
    }
    return { ok: true };
};

export const getProfile = async ({ services, args }: Props<AuthBaseArgs, AuthServices>): Promise<PublicUserDto> => {
    const [err, user] = await services.db.findById<UserDocument>(USER_MODEL, args.user.userId);
    if (err) {
        throw new InternalServerError('Failed to load profile', {
            cause: err,
            key: 'backend.auth.profile.db-error',
        });
    }
    if (!user || !user.isActive) {
        throw new NotAuthenticatedError('Account inactive', {
            cause: 'user-inactive',
            key: 'backend.auth.user-inactive',
        });
    }
    return toPublicUser(user);
};
