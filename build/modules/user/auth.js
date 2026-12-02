"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isHiringManager = exports.isManager = exports.isOwnerOrSysAdmin = exports.isFinanceOrOwner = exports.isAdminPortal = exports.isFullAdmin = exports.isAnyMember = void 0;
const roles_1 = require("../../core/constants/roles");
const isAnyMember = (_user) => true;
exports.isAnyMember = isAnyMember;
const isFullAdmin = (user) => roles_1.FULL_ADMIN_ROLES.includes(user.loginRole);
exports.isFullAdmin = isFullAdmin;
const isAdminPortal = (user) => roles_1.ADMIN_PORTAL_ROLES.includes(user.loginRole);
exports.isAdminPortal = isAdminPortal;
const isFinanceOrOwner = (user) => [roles_1.LoginRole.SYSTEM_ADMIN, roles_1.LoginRole.OWNER, roles_1.LoginRole.FINANCE].includes(user.loginRole);
exports.isFinanceOrOwner = isFinanceOrOwner;
const isOwnerOrSysAdmin = (user) => [roles_1.LoginRole.SYSTEM_ADMIN, roles_1.LoginRole.OWNER].includes(user.loginRole);
exports.isOwnerOrSysAdmin = isOwnerOrSysAdmin;
const isManager = (user) => Boolean(user.isManager);
exports.isManager = isManager;
const isHiringManager = (user) => Boolean(user.isHiringManager || roles_1.FULL_ADMIN_ROLES.includes(user.loginRole));
exports.isHiringManager = isHiringManager;
//# sourceMappingURL=auth.js.map