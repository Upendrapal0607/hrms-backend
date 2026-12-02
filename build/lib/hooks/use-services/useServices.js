"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useServices = void 0;
const radash_1 = require("radash");
async function withServices(func, serviceFunctionsByKey, props) {
    const keys = Object.keys(serviceFunctionsByKey);
    const serviceList = await (0, radash_1.parallel)(10, keys, async (key) => {
        const serviceOrFn = serviceFunctionsByKey[key];
        const value = (0, radash_1.isFunction)(serviceOrFn)
            ? await Promise.resolve(serviceOrFn(props))
            : await Promise.resolve(serviceOrFn);
        return { key, value };
    });
    const resolvedServices = (0, radash_1.objectify)(serviceList, (s) => s.key, (s) => s.value);
    return await func({
        ...props,
        services: {
            ...props.services,
            ...resolvedServices,
        },
    });
}
const useServices = (serviceFunctionsByKey) => (func) => (props) => withServices(func, serviceFunctionsByKey, props);
exports.useServices = useServices;
//# sourceMappingURL=useServices.js.map