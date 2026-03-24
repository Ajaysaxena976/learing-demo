import { Logger } from '@platform/observability';
import { Pool } from 'pg';
import { env } from '../../config/env';

let pool: Pool | null = null;
const logger = new Logger('gateway-db');

export async function initDb() {
    if (pool) return;

    pool = new Pool({
        host: env.db.host,
        port: env.db.port,
        user: env.db.user,
        password: env.db.password,
        database: env.db.name,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 60000,
    });

    try {
        const client = await pool.connect();
        client.release();
        logger.info(`[DB] Connected to ${env.db.name} at ${env.db.host}`);
    } catch (e) {
        logger.error(`[DB] Failed to connect: ${e}`);
        // Don't throw here? BootstrapManager handles checks.
        // But initDb is expected to *setup* the pool.
    }
}

export function getDb(): Pool {
    if (!pool) {
        throw new Error('Database not initialized. Please call initDb() first.');
    }
    return pool;
}
