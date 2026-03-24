import { Logger } from '@platform/observability';
import { Pool } from 'pg';
import { env } from '../../config/env';

let pool: Pool | null = null;

const logger = new Logger('decentralized-learning-db');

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
    connectionTimeoutMillis: 2000,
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
