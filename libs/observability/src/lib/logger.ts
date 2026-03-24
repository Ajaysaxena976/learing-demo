import pino from 'pino';
import pretty from 'pino-pretty';
import chalk from 'chalk';
import * as util from 'util';

const isDev = process.env['NODE_ENV'] === 'development' || !process.env['NODE_ENV'];

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

// Intelligent Pattern Registry
const patterns = new Map<string, { count: number; lastAttempt: number; lastLogTime: number }>();
const THROTTLE_WINDOW = 60000;

const baseLogger = isDev ? pino({
    level: 'debug',
    base: undefined
}, pretty({
    colorize: true,
    translateTime: 'HH:MM:ss',
    ignore: 'pid,hostname,context',
    customPrettifiers: {
        level: (level: any) => {
            const levelNum = Number(level);
            if (levelNum <= 20) return chalk.bgMagenta.black.bold(' DEBUG ');
            if (levelNum <= 30) return chalk.bgBlue.black.bold(' INFO  ');
            if (levelNum <= 40) return chalk.bgYellow.black.bold(' WARN  ');
            if (levelNum >= 50) return chalk.bgRed.white.bold(' ERROR ');
            return chalk.bgWhite.black.bold(` ${String(level).toUpperCase()} `);
        }
    },
    messageFormat: (log, messageKey) => {
        const msg = (log[messageKey] as string) || '';
        const level = Number(log['level']);
        const context = (log['context'] as string) || 'SYSTEM';
        const paddedContext = context.padEnd(12).slice(0, 12);

        let contextColor = chalk.cyan;
        if (level >= 50) contextColor = chalk.red.bold;
        else if (level >= 40) contextColor = chalk.yellow.bold;

        return `${chalk.gray('▕')} ${contextColor(paddedContext)} ${chalk.gray('▏')} ${msg}`;
    }
})) : pino({ level: 'info' });

export class Logger {
    private logger: pino.Logger;
    private static intercepted = false;
    public static silent = false;
    private static isIntercepting = false;

    constructor(private context: string = 'SYSTEM') {
        if (!Logger.intercepted && isDev) {
            Logger.intercepted = true;
            Logger.interceptConsole();
        }
        this.logger = baseLogger.child({ context: context.toUpperCase() });
    }

    private static getSignature(msg: string): string {
        // More robust signature generation
        let sig = msg
            .replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z/g, '[TS]')
            .replace(/\d+/g, '[NUM]')
            .replace(/localhost:\[NUM\]/g, '[HOST]')
            .replace(/Attempt \[NUM\]/i, 'Attempt [X]')
            .replace(/\{[\s\S]*\}/g, '[JSON_BLOB]')
            .replace(/err:[\s\S]*/g, '[ERR_REF]')
            .replace(/stack:[\s\S]*/g, '[STACK_REF]')
            .replace(/\s+/g, ' ')
            .trim();

        // If the message is a technical dump, cap the comparison length
        if (sig.length > 100) sig = sig.substring(0, 100);
        return sig;
    }

    private static extractAttempt(msg: string): number {
        const match = msg.match(/Attempt (\d+)/i);
        return match ? parseInt(match[1], 10) : -1;
    }

    private static formatArg(arg: any, isThrottled: boolean): string {
        if (!arg) return '';

        const fullStr = typeof arg === 'string' ? arg : JSON.stringify(arg);
        const attempt = this.extractAttempt(fullStr);

        // Define what constitutes a "Technical Disaster" that needs compression
        const lowerStr = fullStr.toLowerCase();
        const isErrorContext = lowerStr.includes('error') ||
            lowerStr.includes('fail') ||
            lowerStr.includes('offline') ||
            lowerStr.includes('timeout') ||
            lowerStr.includes('crash');

        const isTechnicalDisaster = (fullStr.includes('Kafka') && isErrorContext) ||
            (fullStr.includes('Outbox') && isErrorContext) ||
            (fullStr.includes('Prisma') && isErrorContext) ||
            fullStr.includes('Connection error') ||
            fullStr.includes('AggregateError');

        if (isTechnicalDisaster) {
            const label = fullStr.includes('Outbox') ? 'Outbox' : 'Dependency';
            const prefix = attempt > 0
                ? chalk.red.bold(`[${label} Retry] Attempt ${attempt}`)
                : chalk.red(`[${label} Error] Subsystem is currently offline.`);

            // COMPLETELY block the detail if throttled
            if (isThrottled) return prefix;

            // First time showing detail? Still keep it tight.
            if (typeof arg === 'object' || fullStr.startsWith('{')) {
                return `${prefix} ${chalk.gray('➜ (Technical details suppressed)')}`;
            }
            return prefix;
        }

        if (isThrottled) return chalk.gray('... (Repeated logs muted)');

        if (arg instanceof Error) {
            return chalk.red(`[${arg.name}] ${arg.message}`);
        }

        if (typeof arg === 'object') {
            return util.inspect(arg, { colors: true, depth: 0, compact: true, breakLength: 60 });
        }

        return String(arg);
    }

    private static interceptConsole() {
        const intercept = (level: string, pinoLevel: LogLevel) => {
            const original = (console as any)[level];
            (console as any)[level] = (...args: any[]) => {
                if (Logger.isIntercepting) {
                    original.apply(console, args);
                    return;
                }

                Logger.isIntercepting = true;
                try {
                    const fullMessageStr = args.map(a => {
                        if (typeof a === 'object') {
                            try { return JSON.stringify(a); } catch (e) { return '[Obj]'; }
                        }
                        return String(a);
                    }).join(' ');

                    const lower = fullMessageStr.toLowerCase();

                    // SILENCE strictly technical system warnings
                    if (lower.includes('timeoutnegativewarning') ||
                        lower.includes('experimentalwarning') ||
                        lower.includes('socket.onerror')) return;

                    let context = 'EXTERNAL';
                    if (lower.includes('kafka')) context = lower.includes('outbox') ? 'KAFKA-OUT' : 'KAFKA';
                    else if (lower.includes('prisma')) context = 'PRISMA';
                    else if (lower.includes('nats')) context = 'NATS';
                    else if (lower.includes('outbox')) context = 'OUTBOX';

                    const signature = this.getSignature(fullMessageStr);
                    const now = Date.now();
                    const state = patterns.get(signature);
                    const currentAttempt = this.extractAttempt(fullMessageStr);

                    let shouldLog = true;
                    let isThrottled = false;

                    if (!state) {
                        patterns.set(signature, {
                            count: 1,
                            lastAttempt: currentAttempt,
                            lastLogTime: now
                        });
                        isThrottled = false;
                        shouldLog = true;
                    } else {
                        const isNewAttempt = currentAttempt > 0 && currentAttempt !== state.lastAttempt;
                        // Landmarks: only log 1, 10, 50, 100...
                        const isLandmark = currentAttempt === 1 ||
                            currentAttempt === 10 ||
                            (currentAttempt > 10 && currentAttempt % 50 === 0);

                        if (isNewAttempt) {
                            state.lastAttempt = currentAttempt;
                            if (isLandmark) {
                                shouldLog = true;
                                isThrottled = true;
                            } else {
                                shouldLog = false;
                            }
                        } else if (now - state.lastLogTime > THROTTLE_WINDOW) {
                            state.lastLogTime = now;
                            shouldLog = true;
                            isThrottled = true;
                        } else {
                            shouldLog = false;
                        }
                    }

                    if (shouldLog) {
                        const loggerInstance = new Logger(context);
                        const finalMessage = args.map(arg => this.formatArg(arg, isThrottled)).join(' ');

                        if (finalMessage.trim()) {
                            (loggerInstance.logger as any)[pinoLevel](finalMessage);
                        }
                    }

                } finally {
                    Logger.isIntercepting = false;
                }
            };
        };

        intercept('log', 'info');
        intercept('info', 'info');
        intercept('warn', 'warn');
        intercept('error', 'error');
        intercept('debug', 'debug');
    }

    debug(message: string, meta?: any) { if (!Logger.silent) this.logger.debug(meta || {}, message); }
    info(message: string, meta?: any) { if (!Logger.silent) this.logger.info(meta || {}, message); }
    warn(message: string, meta?: any) { this.logger.warn(meta || {}, message); }
    error(message: string, meta?: any) { this.logger.error(meta || {}, message); }
}
