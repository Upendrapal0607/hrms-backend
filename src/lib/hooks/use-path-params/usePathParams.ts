/* eslint-disable @typescript-eslint/no-explicit-any */
import { isArray, isFunction, tryit } from 'radash';
import zod, { AnyZodObject, ZodError, ZodObject, ZodRawShape } from 'zod';
import { BadRequestError, NextFunc, Props } from '../../core';

const isZodError = (e: unknown): e is ZodError =>
    typeof e === 'object' && e !== null && 'issues' in e && isArray((e as ZodError).issues);

export const withPathParams = async (func: NextFunc, model: AnyZodObject, props: Props) => {
    const [zerr, args] = await tryit(model.parseAsync)(props.request.params);
    if (zerr) {
        if (!isZodError(zerr)) {
            throw new BadRequestError(`Path parameter validation failed: ${(zerr as Error).message}`, {
                key: 'err.path-params.parsing',
                cause: zerr,
            });
        }
        throw new BadRequestError(
            'Path parameter validation failed: ' +
                zerr.issues.map((e) => `${e.path.join('.')}: ${e.message.toLowerCase()}`).join(', '),
            {
                key: 'err.path-params.failed',
                cause: zerr,
            },
        );
    }
    return await func({
        ...props,
        args: {
            ...props.args,
            ...(args as Record<string, unknown>),
        },
    });
};

export const usePathParams =
    <TRawShape extends ZodRawShape>(shapeMaker: ZodObject<TRawShape> | ((z: typeof zod) => TRawShape)) =>
    (func: NextFunc<Props<any, any>>): NextFunc<Props> => {
        const model = isFunction(shapeMaker) ? zod.object(shapeMaker(zod)) : shapeMaker;
        return (props) => withPathParams(func as NextFunc, model, props);
    };
