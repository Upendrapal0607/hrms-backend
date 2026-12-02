import { MongoClient } from '../../core/database/client';
import { AuthContextUser } from '../../core/hooks';
import { Props } from '../../lib/core';

export interface PublicUserDto {
    id: string;
    email: string;
    employeeCode: string | null;
    fullName: string;
    department: string | null;
    designation: string | null;
    loginRole: string;
    isManager: boolean;
    isHiringManager: boolean;
    hasEmployeeProfile: boolean;
    defaultRoute: string;
}

export interface AuthTokenResponse {
    user: PublicUserDto;
    accessToken: string;
    refreshToken: string;
}

export interface LoginArgs {
    identifier: string;
    password: string;
}

export interface RefreshArgs {
    refreshToken: string;
}

export interface AuthBaseArgs {
    user: AuthContextUser;
}

export interface AuthServices {
    db: MongoClient;
    logger: { captureError: (err: unknown, ctx?: unknown) => void };
    authSrv: {
        loginUser: (props: Props<LoginArgs, AuthServices>) => Promise<AuthTokenResponse>;
        refreshSession: (props: Props<RefreshArgs, AuthServices>) => Promise<AuthTokenResponse>;
        logoutUser: (props: Props<AuthBaseArgs, AuthServices>) => Promise<{ ok: boolean }>;
        getProfile: (props: Props<AuthBaseArgs, AuthServices>) => Promise<PublicUserDto>;
    };
}
