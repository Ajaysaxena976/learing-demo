import { Logger } from '@platform/observability';
import { Pool } from 'pg';
import { env } from '../../config/env';

let pool: Pool | null = null;

const logger = new Logger('accounts-db');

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
    connectionTimeoutMillis: 60000, // Increase to 60s for slow connections
    // ssl: disabled as server does not support it
  });

  // Test connection
  const client = await pool.connect();
  client.release();
  logger.info(`[DB] Connected to ${env.db.name} at ${env.db.host}`);
}

export function getDb(): Pool {
  if (!pool) {
    throw new Error('Database not initialized. Please call initDb() first.');
  }
  return pool;
}
