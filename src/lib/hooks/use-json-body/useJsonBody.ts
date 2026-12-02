/* eslint-disable @typescript-eslint/no-explicit-any */
import { isArray, isFunction, tryit } from 'radash';
import zod, { AnyZodObject, ZodArray, ZodError, ZodObject, ZodRawShape, ZodTypeAny } from 'zod';
import { BadRequestError, NextFunc, Props } from '../../core';

const isZodError = (e: unknown): e is ZodError =>
    typeof e === 'object' && e !== null && 'issues' in e && isArray((e as ZodError).issues);

const normalizeArrayFields = (body: any) => {
    if (!body || typeof body !== 'object') {
        return body;
    }

    for (const key in body) {
        const value = body[key];
        if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            const keys = Object.keys(value);
            if (keys.length > 0 && keys.every((k) => /^\d+$/.test(k))) {
                body[key] = Object.values(value);
            }
        }
    }
    return body;
};

export const withJsonBody = async (
    func: NextFunc,
    name: string | undefined,
    model: AnyZodObject | ZodArray<any>,
    props: Props,
) => {
    const normalizedBody = normalizeArrayFields(props.request.body);
    const [zerr, args] = await tryit(model.parseAsync)(normalizedBody);
    if (zerr) {
        if (!isZodError(zerr)) {
            throw new BadRequestError(`Json body validation failed: ${(zerr as Error).message}`, {
                key: 'err.json-body.parsing',
                cause: zerr,
            });
        }
        throw new BadRequestError(
            'Json body validation failed: ' +
                zerr.issues.map((e) => `${e.path.join('.')}: ${e.message.toLowerCase()}`).join(', '),
            {
                key: 'err.json-body.failed',
                cause: zerr,
            },
        );
    }
    return await func({
        ...props,
        args: {
            ...props.args,
            ...(name ? { [name]: args } : args),
        },
    });
};

export const useJsonBody =
    <TRawShape extends ZodRawShape>(shapeMaker: ZodObject<TRawShape> | ((z: typeof zod) => TRawShape)) =>
    (func: NextFunc<Props<any, any>>): NextFunc<Props> => {
        const model = isFunction(shapeMaker) ? zod.object(shapeMaker(zod)) : shapeMaker;
        return (props) => withJsonBody(func as NextFunc, undefined, model, props);
    };

export const useJsonArrayBody =
    <TString extends string, TShape extends ZodTypeAny>(
        name: TString,
        shapeMaker: ZodArray<TShape> | ((z: typeof zod) => TShape),
    ) =>
    (func: NextFunc<Props<any, any>>): NextFunc<Props> => {
        const model = isFunction(shapeMaker) ? zod.array(shapeMaker(zod)) : shapeMaker;
        return (props) => withJsonBody(func as NextFunc, name, model, props);
    };
