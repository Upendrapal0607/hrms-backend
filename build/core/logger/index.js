"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useLogger = exports.logger = void 0;
const isProd = process.env.NODE_ENV === 'production';
function emit(level, context, message, extra) {
    const ts = new Date().toISOString();
    if (isProd) {
        const payload = { timestamp: ts, level, context, message, ...(extra ? { extra } : {}) };
        process.stdout.write(`${JSON.stringify(payload)}\n`);
        return;
    }
    const line = `[${ts}] [${level.toUpperCase()}] [${context}] ${message}`;
    if (level === 'error') {
        // eslint-disable-next-line no-console
        console.error(line, extra ?? '');
    }
    else if (level === 'warn') {
        // eslint-disable-next-line no-console
        console.warn(line, extra ?? '');
    }
    else {
        // eslint-disable-next-line no-console
        console.log(line);
    }
}
exports.logger = {
    info: (context, message, extra) => emit('info', context, message, extra),
    warn: (context, message, extra) => emit('warn', context, message, extra),
    error: (context, message, extra) => emit('error', context, message, extra),
    captureError: (err, context) => emit('error', 'CaptureError', err instanceof Error ? err.message : String(err), context),
};
const useLogger = () => exports.logger;
exports.useLogger = useLogger;
//# sourceMappingURL=index.js.map