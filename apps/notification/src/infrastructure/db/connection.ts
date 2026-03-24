import { Logger } from '@platform/observability';
import { Pool } from 'pg';
import { env } from '../../config/env';

let pool: Pool | null = null;

const logger = new Logger('notification-db');

export async function initDb() {
  if (pool) return;

  pool = new Pool({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.name,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 60000, // Increased to 60s for remote connections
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
