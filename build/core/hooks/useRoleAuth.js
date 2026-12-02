"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useRoleAuth = void 0;
const core_1 = require("../../lib/core");
const withRoleAuth = async (func, props, opts) => {
    const user = props.args.user;
    if (!user) {
        throw new core_1.NotAuthorizedError('Authenticated user missing in context', {
            cause: 'missing-user',
            key: 'backend.auth.role-auth-error',
        });
    }
    const roles = opts.roles || [];
    if (roles.length > 0) {
        const allowed = roles.some((predicate) => predicate(user));
        if (!allowed) {
            throw new core_1.NotAuthorizedError('You are not authorized to access this resource', {
                cause: 'role-auth',
                key: 'backend.auth.role-auth-error',
            });
        }
    }
    return await func(props);
};
const useRoleAuth = (opts) => 
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(func) => (props) => withRoleAuth(func, props, opts);
exports.useRoleAuth = useRoleAuth;
//# sourceMappingURL=useRoleAuth.js.map