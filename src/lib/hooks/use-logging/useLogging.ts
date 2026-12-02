import { NextFunc, Props } from '../../core';
import { logger as coreLogger } from '../../../core/logger';

export const useLogging =
    () =>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (func: NextFunc<Props<any, any>>): NextFunc =>
    async (props: Props) => {
        const start = Date.now();
        try {
            return await (func as NextFunc)(props);
        } catch (err) {
            coreLogger.error(
                'Endpoint',
                `${props.request.method} ${props.request.path} failed in ${Date.now() - start}ms`,
                err,
            );
            throw err;
        }
    };
