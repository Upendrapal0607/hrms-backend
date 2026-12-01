"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FULL_ADMIN_ROLES = exports.ADMIN_PORTAL_ROLES = exports.LoginRole = void 0;
exports.isAdminPortalRole = isAdminPortalRole;
var LoginRole;
(function (LoginRole) {
    LoginRole["SYSTEM_ADMIN"] = "SYSTEM_ADMIN";
    LoginRole["OWNER"] = "OWNER";
    LoginRole["HR"] = "HR";
    LoginRole["FINANCE"] = "FINANCE";
    LoginRole["EMPLOYEE"] = "EMPLOYEE";
})(LoginRole || (exports.LoginRole = LoginRole = {}));
exports.ADMIN_PORTAL_ROLES = [
    LoginRole.SYSTEM_ADMIN,
    LoginRole.OWNER,
    LoginRole.HR,
    LoginRole.FINANCE,
];
exports.FULL_ADMIN_ROLES = [LoginRole.SYSTEM_ADMIN, LoginRole.OWNER, LoginRole.HR];
function isAdminPortalRole(role) {
    return exports.ADMIN_PORTAL_ROLES.includes(role);
}
//# sourceMappingURL=roles.js.map