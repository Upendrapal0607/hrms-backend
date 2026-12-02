"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useLogging = void 0;
const logger_1 = require("../../../core/logger");
const useLogging = () => 
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(func) => async (props) => {
    const start = Date.now();
    try {
        return await func(props);
    }
    catch (err) {
        logger_1.logger.error('Endpoint', `${props.request.method} ${props.request.path} failed in ${Date.now() - start}ms`, err);
        throw err;
    }
};
exports.useLogging = useLogging;
//# sourceMappingURL=useLogging.js.map