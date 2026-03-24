export * from './lib/kafka-manager';
export * from './lib/outbox-worker';

export const logger = {
    info: (msg: string) => console.log(`[INFO] ${msg}`),
    error: (msg: string) => console.error(`[ERROR] ${msg}`),
};
