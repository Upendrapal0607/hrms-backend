import { ADMIN_PORTAL_ROLES, FULL_ADMIN_ROLES, LoginRole } from '../../core/constants/roles';
import { AuthContextUser } from '../../core/hooks';

export const isAnyMember = (_user: AuthContextUser): boolean => true;

export const isFullAdmin = (user: AuthContextUser): boolean => FULL_ADMIN_ROLES.includes(user.loginRole);

export const isAdminPortal = (user: AuthContextUser): boolean => ADMIN_PORTAL_ROLES.includes(user.loginRole);

export const isFinanceOrOwner = (user: AuthContextUser): boolean =>
    [LoginRole.SYSTEM_ADMIN, LoginRole.OWNER, LoginRole.FINANCE].includes(user.loginRole);

export const isOwnerOrSysAdmin = (user: AuthContextUser): boolean =>
    [LoginRole.SYSTEM_ADMIN, LoginRole.OWNER].includes(user.loginRole);

export const isManager = (user: AuthContextUser): boolean => Boolean(user.isManager);

export const isHiringManager = (user: AuthContextUser): boolean =>
    Boolean(user.isHiringManager || FULL_ADMIN_ROLES.includes(user.loginRole));
