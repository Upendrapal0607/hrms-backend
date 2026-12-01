import jwt, { SignOptions } from 'jsonwebtoken';
import { getConfig } from '../../../core/config';
import { isAdminPortalRole } from '../../../core/constants/roles';
import { UnauthorizedError } from '../../../core/errors/appError';
import { JwtPayload } from '../../../core/middleware/auth';
import { hashPassword, verifyPassword } from '../../../utils/password';
import { recordAudit } from '../../audit/service';
import { findById, findByIdentifier, touchLastLogin, updateRefreshToken } from '../../user/service';
import { UserDocument } from '../../user/types';
import { AuthTokenResponse, PublicUserDto } from '../types';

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

async function issueTokens(user: UserDocument): Promise<{ accessToken: string; refreshToken: string }> {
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
    await updateRefreshToken(String(user._id), refreshHash);

    return { accessToken, refreshToken };
}

export async function loginUser(identifier: string, password: string): Promise<AuthTokenResponse> {
    const user = await findByIdentifier(identifier);
    if (!user) {
        throw new UnauthorizedError('Invalid employee ID/email or password');
    }
    if (!user.isActive) {
        throw new UnauthorizedError('Your account is inactive. Contact your HR admin.');
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
        throw new UnauthorizedError('Invalid employee ID/email or password');
    }

    const tokens = await issueTokens(user);
    await touchLastLogin(String(user._id));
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
}

export async function refreshSession(refreshToken: string): Promise<AuthTokenResponse> {
    const cfg = getConfig();
    let payload: JwtPayload;
    try {
        payload = jwt.verify(refreshToken, cfg.JWT_REFRESH_SECRET) as JwtPayload;
    } catch {
        throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const user = await findById(payload.sub);
    if (!user || !user.isActive || !user.refreshTokenHash) {
        throw new UnauthorizedError('Session revoked or inactive');
    }

    const matches = await verifyPassword(refreshToken, user.refreshTokenHash);
    if (!matches) {
        throw new UnauthorizedError('Refresh token mismatch');
    }

    const tokens = await issueTokens(user);
    return {
        user: toPublicUser(user),
        ...tokens,
    };
}

export async function logoutUser(userId: string): Promise<{ ok: boolean }> {
    await updateRefreshToken(userId, null);
    return { ok: true };
}

export async function getProfileByUserId(userId: string): Promise<PublicUserDto> {
    const user = await findById(userId);
    if (!user || !user.isActive) {
        throw new UnauthorizedError('Account inactive');
    }
    return toPublicUser(user);
}
