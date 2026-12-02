const isProd = process.env.NODE_ENV === 'production';

function emit(level: 'info' | 'warn' | 'error', context: string, message: string, extra?: unknown): void {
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
    } else if (level === 'warn') {
        // eslint-disable-next-line no-console
        console.warn(line, extra ?? '');
    } else {
        // eslint-disable-next-line no-console
        console.log(line);
    }
}

export const logger = {
    info: (context: string, message: string, extra?: unknown) => emit('info', context, message, extra),
    warn: (context: string, message: string, extra?: unknown) => emit('warn', context, message, extra),
    error: (context: string, message: string, extra?: unknown) => emit('error', context, message, extra),
    captureError: (err: unknown, context?: unknown) =>
        emit('error', 'CaptureError', err instanceof Error ? err.message : String(err), context),
};

export const useLogger = () => logger;
