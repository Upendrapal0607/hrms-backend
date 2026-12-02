import { NextFunc, NotAuthorizedError, Props } from '../../lib/core';

export type AccessPredicate = (props: Props) => Promise<boolean> | boolean;

export interface AccessControlOpts {
    access: AccessPredicate[];
}

const withAccessControl = async (func: NextFunc, props: Props, opts: AccessControlOpts) => {
    for (const check of opts.access) {
        const ok = await check(props);
        if (!ok) {
            throw new NotAuthorizedError('Access denied by policy check', {
                cause: 'access-control',
                key: 'backend.auth.access-control-denied',
            });
        }
    }
    return await func(props);
};

export const useAccessControl =
    (opts: AccessControlOpts) =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (func: NextFunc<Props<any, any>>): NextFunc =>
    (props: Props) =>
        withAccessControl(func as NextFunc, props, opts);
