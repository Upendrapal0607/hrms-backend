import { NextFunc, NotAuthorizedError, Props } from '../../lib/core';
import { AuthContextUser } from './useAuth';

export type RolePredicate = (user: AuthContextUser) => boolean;

export interface RoleAuthOpts {
    roles?: RolePredicate[];
}

const withRoleAuth = async (func: NextFunc, props: Props, opts: RoleAuthOpts) => {
    const user = props.args.user as AuthContextUser | undefined;
    if (!user) {
        throw new NotAuthorizedError('Authenticated user missing in context', {
            cause: 'missing-user',
            key: 'backend.auth.role-auth-error',
        });
    }

    const roles = opts.roles || [];
    if (roles.length > 0) {
        const allowed = roles.some((predicate) => predicate(user));
        if (!allowed) {
            throw new NotAuthorizedError('You are not authorized to access this resource', {
                cause: 'role-auth',
                key: 'backend.auth.role-auth-error',
            });
        }
    }

    return await func(props);
};

export const useRoleAuth =
    (opts: RoleAuthOpts) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (func: NextFunc<Props<any, any>>): NextFunc =>
    (props: Props) =>
        withRoleAuth(func as NextFunc, props, opts);
