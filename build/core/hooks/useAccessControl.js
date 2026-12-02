"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAccessControl = void 0;
const core_1 = require("../../lib/core");
const withAccessControl = async (func, props, opts) => {
    for (const check of opts.access) {
        const ok = await check(props);
        if (!ok) {
            throw new core_1.NotAuthorizedError('Access denied by policy check', {
                cause: 'access-control',
                key: 'backend.auth.access-control-denied',
            });
        }
    }
    return await func(props);
};
const useAccessControl = (opts) => 
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(func) => (props) => withAccessControl(func, props, opts);
exports.useAccessControl = useAccessControl;
//# sourceMappingURL=useAccessControl.js.map