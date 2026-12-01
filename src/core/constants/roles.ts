export enum LoginRole {
    SYSTEM_ADMIN = 'SYSTEM_ADMIN',
    OWNER = 'OWNER',
    HR = 'HR',
    FINANCE = 'FINANCE',
    EMPLOYEE = 'EMPLOYEE',
}

export const ADMIN_PORTAL_ROLES: readonly LoginRole[] = [
    LoginRole.SYSTEM_ADMIN,
    LoginRole.OWNER,
    LoginRole.HR,
    LoginRole.FINANCE,
];

export const FULL_ADMIN_ROLES: readonly LoginRole[] = [LoginRole.SYSTEM_ADMIN, LoginRole.OWNER, LoginRole.HR];

export function isAdminPortalRole(role: LoginRole): boolean {
    return ADMIN_PORTAL_ROLES.includes(role);
}
