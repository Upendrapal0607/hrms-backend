"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestLoggerMiddleware = requestLoggerMiddleware;
const logger_1 = require("../logger");
function requestLoggerMiddleware(req, res, next) {
    const started = Date.now();
    res.on('finish', () => {
        const ms = Date.now() - started;
        logger_1.logger.info('HTTP', `${req.method} ${req.originalUrl} ${res.statusCode} (${ms}ms)`);
    });
    next();
}
//# sourceMappingURL=requestLogger.js.map