"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useExpress = void 0;
const radash_1 = require("radash");
const core_1 = require("../../core");
const logger_1 = require("../../../core/logger");
const makeRequest = (req) => ({
    url: req.originalUrl,
    path: req.path,
    file: req.file,
    files: req.files,
    method: req.method,
    ip: req.ip || '',
    startedAt: Date.now(),
    protocol: req.protocol,
    headers: req.headers,
    cookies: req.cookies,
    body: req.body ?? null,
    query: req.query || {},
    params: req.params || {},
});
function sendExpressResponse(expressRes, finalResponse) {
    expressRes.status(finalResponse.status);
    for (const [key, val] of Object.entries(finalResponse.headers || {})) {
        expressRes.setHeader(key, val);
    }
    if (finalResponse.cookies?.length) {
        for (const cookie of finalResponse.cookies) {
            expressRes.cookie(cookie.name, cookie.value, cookie.options || {});
        }
    }
    if (finalResponse.binary) {
        expressRes.send(finalResponse.binary.buffer);
        return;
    }
    if (expressRes.headersSent) {
        return;
    }
    expressRes.json(finalResponse.body);
}
async function withExpress(func, req, expressRes, next) {
    const [error, result] = await (0, radash_1.try)(async () => {
        const resolved = (0, radash_1.isPromise)(func) ? await func : func;
        return await resolved({
            ...(0, core_1.props)(),
            request: makeRequest(req),
            framework: {
                req,
                res: expressRes,
                next,
            },
        });
    })();
    if (error && !(error instanceof core_1.LumoError)) {
        logger_1.logger.error('ExpressHook', 'Unhandled endpoint error', error);
    }
    const finalResponse = (0, core_1.response)(error, result);
    sendExpressResponse(expressRes, finalResponse);
    return finalResponse;
}
const useExpress = () => (func) => async (req, expressRes, next) => {
    await withExpress(func, req, expressRes, next);
};
exports.useExpress = useExpress;
//# sourceMappingURL=useExpress.js.map