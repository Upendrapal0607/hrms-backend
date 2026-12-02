import { isFunction, objectify, parallel } from 'radash';
import { NextFunc, Props } from '../../core';

export type ServiceMap<TServices extends Record<string, unknown>> = {
    [Key in keyof TServices]:
        | TServices[Key]
        | Promise<TServices[Key]>
        | ((props: Props) => Promise<TServices[Key]>)
        | ((props: Props) => TServices[Key]);
};

async function withServices(func: NextFunc, serviceFunctionsByKey: Record<string, unknown>, props: Props) {
    const keys = Object.keys(serviceFunctionsByKey);
    const serviceList = await parallel(10, keys, async (key) => {
        const serviceOrFn = serviceFunctionsByKey[key];
        const value = isFunction(serviceOrFn)
            ? await Promise.resolve((serviceOrFn as (p: Props) => unknown)(props))
            : await Promise.resolve(serviceOrFn);
        return { key, value };
    });

    const resolvedServices = objectify(
        serviceList,
        (s) => s.key,
        (s) => s.value,
    );

    return await func({
        ...props,
        services: {
            ...props.services,
            ...resolvedServices,
        },
    });
}

export const useServices =
    <TServices extends Record<string, unknown>>(serviceFunctionsByKey: ServiceMap<TServices>) =>
    (func: NextFunc): NextFunc =>
    (props: Props) =>
        withServices(func, serviceFunctionsByKey as Record<string, unknown>, props);
